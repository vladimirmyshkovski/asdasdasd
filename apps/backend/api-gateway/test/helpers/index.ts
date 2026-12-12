import crypto from 'crypto';
import { execFileSync, execSync } from 'child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { e2eChannelCredentials } from './grpc-credentials';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';
const SECRET = process.env.JWT_ACCESS_SECRET || 'local-test-secret';
const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

const OWNER_API_KEY = 'kvads_f1e62311-187c-4e60-910e-cf0d13a1aaf2';
const USER_API_KEY = 'kvads_1a5505db-9049-4883-bd13-6a6bdd2bbf47';

let cachedTestAccountId: string | null = null;

function base64urlEncode(buffer: Buffer): string {
  return buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function signAs(
  userId: string = DEFAULT_USER_ID,
  account: string = userId,
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = { sub: userId, account, iat: now, exp: now + 3600 };

  const encodedHeader = base64urlEncode(Buffer.from(JSON.stringify(header)));
  const encodedPayload = base64urlEncode(Buffer.from(JSON.stringify(payload)));

  const signature = crypto
    .createHmac('sha256', SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  const token = `${encodedHeader}.${encodedPayload}.${signature}`;
  return `Bearer ${token}`;
}

function uniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function uniqueUuid(): string {
  return crypto.randomUUID();
}

async function waitForStack(maxRetries: number = 30, delayMs: number = 2000): Promise<void> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${BASE_URL}/`);
      if (response.ok) {
        return;
      }
    } catch {
      // continue polling
    }
    if (i < maxRetries - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  throw new Error(`Stack unreachable at ${BASE_URL} after ${maxRetries} retries`);
}

async function resolveTestAccountId(): Promise<string> {
  if (cachedTestAccountId !== null) {
    return cachedTestAccountId;
  }

  const output = execSync(
    'gel --dsn "gel://edgedb:secret@localhost:5656/auth?tls_security=insecure" query "SELECT auth::Account { id } LIMIT 1"',
    { encoding: 'utf-8' }
  );

  const parsed = JSON.parse(output.trim());
  cachedTestAccountId = parsed.id as string;
  return cachedTestAccountId;
}

interface FreshApiKey {
  apiKey: string;
  accountId: string;
  organizationId: string;
  roleId: string;
}

interface FreshApiKeyOptions {
  /** Permission enum refs (e.g. `['auth::Permission.Owner']`). Default: Owner. */
  permissions?: string[];
  /** CustomRole name. Default: 'Owner'. */
  roleName?: string;
}

/**
 * Create a fresh Account + carrier Organization + CustomRole + Member +
 * ApiKey in one transactional Gel insert.
 *
 * The carrier Organization is soft-deleted immediately after insert
 * (`isDeleted := true, deletedAt := now()`) so `countOrganizationsByAccount`
 * filters it out, keeping Free-Tier quota at 0 for the fresh account —
 * each e2e file (or test) can POST its own quota-1 org via
 * /auth/organizations without colliding with other tests.
 *
 * The Member link is REQUIRED so that auth-service's `checkPermission`
 * RPC can resolve the caller's permissions via `Member.role.permissions`
 * (the canonical permission grant). Without it, any new
 * `@RequirePermission(...)` guard on admin endpoints (OrgInvite,
 * OrgChangeRoles, OrgRemoveMember) would always return 403, since the
 * EdgeQL query filters `auth::Member` by `(account, organization)`.
 *
 * The new ApiKey's `createdBy` is the fresh Account itself: auth-service's
 * `validateApiKey` returns `.createdBy.id` as `accountId`, so the api-gateway
 * guard sees the fresh Account's id. validateApiKey does not filter by
 * Organization.isDeleted, so the soft-deleted carrier still resolves the
 * key to its (accountId, organizationId).
 *
 * Use the `permissions` option to create keys with restricted (or empty)
 * permission sets — e.g. `freshApiKey({ permissions: [] })` for negative
 * permission tests where the key is valid but lacks `CmsPostCreate`.
 */
async function freshApiKey(
  options: FreshApiKeyOptions = {},
): Promise<FreshApiKey> {
  const subject = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const apiKeyValue = `kvads_${crypto.randomUUID()}`;
  const keyHash = crypto.createHash('sha256').update(apiKeyValue).digest('hex');
  const keyPrefix = apiKeyValue.substring(0, 12);
  const orgName = `e2e-carrier-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const roleName = options.roleName ?? 'Owner';
  const permissions = options.permissions ?? ['auth::Permission.Owner'];
  const permissionsEdgeql =
    permissions.length === 0
      ? '<array<auth::Permission>>[]'
      : `[${permissions.join(', ')}]`;
  const authDsn =
    process.env.AUTH_GEL_DSN ||
    'gel://edgedb:secret@localhost:5656/auth?tls_security=insecure';

  const edgeql = `
WITH
  idn := (INSERT ext::auth::Identity {
    issuer := 'e2e-issuer',
    subject := '${subject}'
  }),
  acc := (INSERT auth::Account {
    identity := idn
  }),
  org := (INSERT auth::Organization {
    name := '${orgName}'
  }),
  carrier_role := (INSERT auth::CustomRole {
    organization := org,
    name := '${roleName}',
    permissions := ${permissionsEdgeql}
  }),
  member := (INSERT auth::Member {
    organization := org,
    account := acc,
    role := carrier_role
  }),
  key := (INSERT auth::ApiKey {
    organization := org,
    keyHash := '${keyHash}',
    keyPrefix := '${keyPrefix}',
    name := 'e2e-fresh-key',
    isActive := true,
    createdBy := acc
  })
SELECT {
  accountId := acc.id,
  organizationId := org.id,
  roleId := carrier_role.id
}
`;

  const tmpDir = mkdtempSync(join(tmpdir(), 'fresh-api-key-'));
  const scriptPath = join(tmpDir, 'seed.edgeql');
  writeFileSync(scriptPath, edgeql, 'utf-8');
  let output: string;
  try {
    output = execFileSync(
      'gel',
      [
        '--no-cli-update-check',
        '--dsn',
        authDsn,
        'query',
        '--file',
        scriptPath,
        '-F',
        'json',
      ],
      { encoding: 'utf-8' },
    );
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }

  const parsed = JSON.parse(output.trim()) as Array<{
    accountId: string;
    organizationId: string;
    roleId: string;
  }>;
  const row = parsed[0];
  const organizationId = row.organizationId;

  const softDelEdgeql = `
UPDATE auth::Organization
FILTER .id = <uuid>'${organizationId}'
SET {
  isDeleted := true,
  deletedAt := datetime_current()
}
`;
  const softDelDir = mkdtempSync(join(tmpdir(), 'fresh-api-key-soft-del-'));
  const softDelScriptPath = join(softDelDir, 'soft-del.edgeql');
  writeFileSync(softDelScriptPath, softDelEdgeql, 'utf-8');
  try {
    execFileSync(
      'gel',
      [
        '--no-cli-update-check',
        '--dsn',
        authDsn,
        'query',
        '--file',
        softDelScriptPath,
        '-F',
        'json',
      ],
      { encoding: 'utf-8' },
    );
  } finally {
    rmSync(softDelDir, { recursive: true, force: true });
  }

  return {
    apiKey: apiKeyValue,
    accountId: row.accountId,
    organizationId,
    roleId: row.roleId,
  };
}

/**
 * Convenience helper for negative permission tests: returns a fresh, valid
 * api-key whose role has NO permissions. The key authenticates (so the
 * response is 403 rather than 401), but any `@RequirePermission()` guard
 * rejects the request.
 */
async function freshApiKeyWithoutPermissions(): Promise<FreshApiKey> {
  return freshApiKey({ roleName: 'NoPerms', permissions: [] });
}

function apiKeyAuth(account: 'owner' | 'user' = 'owner'): string {
  return account === 'owner' ? OWNER_API_KEY : USER_API_KEY;
}

export {
  signAs,
  uniqueId,
  uniqueUuid,
  waitForStack,
  resolveTestAccountId,
  freshApiKey,
  freshApiKeyWithoutPermissions,
  apiKeyAuth,
  e2eChannelCredentials,
};
export type { FreshApiKey };