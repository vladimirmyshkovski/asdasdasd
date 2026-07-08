/* eslint-disable no-console */
import { createClient } from 'edgedb';
import { auth } from '../src/auth/auth.interfaces';

interface BackfillSummary {
  totalAccounts: number;
  accountsWithoutOrg: number;
  createdOrgs: number;
  skipped: number;
  errors: Array<{ accountId: string; error: string }>;
}

async function main(): Promise<void> {
  const client = createClient({
    instanceName: process.env.GEL_INSTANCE ?? 'auth_service',
    database: process.env.GEL_DATABASE ?? 'auth_service',
  });

  const summary: BackfillSummary = {
    totalAccounts: 0,
    accountsWithoutOrg: 0,
    createdOrgs: 0,
    skipped: 0,
    errors: [],
  };

  const accountsResult = await client.query<auth.Account>(`
    select auth::Account {
      id,
      email,
    }
  `);
  summary.totalAccounts = accountsResult.length;

  const accountsWithoutOrg = await client.query<auth.Account>(`
    select auth::Account {
      id,
      email,
    }
    filter not exists (
      select .memberships.organization
      filter not .isDeleted
    )
  `);
  summary.accountsWithoutOrg = accountsWithoutOrg.length;

  console.log(
    `[backfill] Found ${summary.totalAccounts} accounts; ` +
      `${summary.accountsWithoutOrg} need an Organization.`,
  );

  for (const account of accountsWithoutOrg) {
    const email = account.email ?? `${account.id}@unknown`;
    const orgName = `${email}'s Workspace`;

    try {
      await client.transaction(async (tx) => {
        const orgInsert = await tx.query<{ id: string }>(`
          insert auth::Organization {
            name := <str>$name
          }
        `, { name: orgName });

        const newOrgId = orgInsert[0]?.id;
        if (!newOrgId) {
          throw new Error('Failed to create organization');
        }

        const ownerRoleInsert = await tx.query<{ id: string }>(`
          insert auth::CustomRole {
            organization := <uuid>$orgId,
            name := 'Owner',
            permissions := array_agg(auth::Permission.Owner)
          }
        `, { orgId: newOrgId });

        const newRoleId = ownerRoleInsert[0]?.id;
        if (!newRoleId) {
          throw new Error('Failed to create Owner role');
        }

        await tx.query(`
          insert auth::Member {
            organization := <uuid>$orgId,
            account := <uuid>$accountId,
            role := <uuid>$roleId
          }
        `, {
          orgId: newOrgId,
          accountId: account.id,
          roleId: newRoleId,
        });
      });

      summary.createdOrgs += 1;
      console.log(`[backfill] Created "${orgName}" for account ${email}`);
    } catch (err) {
      summary.errors.push({
        accountId: account.id,
        error: err instanceof Error ? err.message : String(err),
      });
      summary.skipped += 1;
      console.error(
        `[backfill] Failed for ${email}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  console.log('---');
  console.log('[backfill] Done.');
  console.log(`  Total accounts scanned:  ${summary.totalAccounts}`);
  console.log(`  Accounts needing org:     ${summary.accountsWithoutOrg}`);
  console.log(`  Organizations created:   ${summary.createdOrgs}`);
  console.log(`  Skipped (errors):         ${summary.skipped}`);

  if (summary.errors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[backfill] Fatal:', err);
  process.exit(1);
});