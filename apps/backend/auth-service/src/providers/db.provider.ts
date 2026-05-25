import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import type {
  GetCurrentAccountReturns,
  CreateAccountReturns,
} from '../../edgeql/queries';
import { getCurrentAccount, createAccount } from '../../edgeql/queries';

@Injectable()
export class AuthDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async getCurrentAccount(request: {
    auth_token: string;
  }): Promise<GetCurrentAccountReturns> {
    const { auth_token } = request;
    return await getCurrentAccount(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth_token,
      }),
    );
  }

  async createAccount(request: {
    auth_token: string;
  }): Promise<CreateAccountReturns> {
    const { auth_token } = request;
    return createAccount(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth_token,
      }),
    );
  }

  async checkPermission(request: {
    account_id: string;
    org_id: string;
    permission: string;
  }): Promise<boolean> {
    const query = `
      select exists (
        select auth::Member
        filter .account.id = <uuid>$account_id
           and .organization.id = <uuid>$org_id
           and <auth::Permission>$permission in array_unpack(.role.permissions)
      )
    `;
    const result = (await this.$edgedb.client.queryRequiredSingle(
      query,
      {
        account_id: request.account_id,
        org_id: request.org_id,
        permission: request.permission,
      },
    )) as boolean;
    return result;
  }

  async createOrganization(request: {
    name: string;
    account_id: string;
  }): Promise<string> {
    const query = `
      with account := (select auth::Account filter .id = <uuid>$account_id),
      org := (
        insert auth::Organization {
          name := $name
        }
      ),
      owner_role := (
        insert auth::CustomRole {
          organization := org,
          name := 'Owner',
          permissions := array_agg(auth::Permission.Owner)
        }
      ),
      member := (
        insert auth::Member {
          organization := org,
          account := account,
          role := owner_role
        }
      )
      select org { id }
    `;
    const result = (await this.$edgedb.client.queryRequiredSingle(
      query,
      { name: request.name, account_id: request.account_id },
    )) as { id: string };
    return result.id;
  }

  async inviteToOrganization(request: {
    email: string;
    org_id: string;
    role: string;
    token: string;
    expires_at: Date;
  }): Promise<void> {
    const query = `
      insert auth::Invitation {
        email := $email,
        organization := (select auth::Organization filter .id = <uuid>$org_id),
        role := <auth::OrgRole>$role,
        token := $token,
        expires_at := <datetime>$expires_at
      }
    `;
    await this.$edgedb.client.query(query, {
      email: request.email,
      org_id: request.org_id,
      role: request.role,
      token: request.token,
      expires_at: request.expires_at,
    });
  }

  async acceptInvitation(request: {
    token: string;
    account_id: string;
  }): Promise<void> {
    const query = `
      with
        invitation := assert_exists((
          select auth::Invitation
          filter .token = $token
            and not .accepted
            and .expires_at > datetime_current()
        )),
        account := (select auth::Account filter .id = <uuid>$account_id),
        org := invitation.organization,
        custom_role := assert_exists((
          select auth::CustomRole
          filter .organization = org and .name = 'Owner'
          limit 1
        )),
        member := (
          insert auth::Member {
            organization := org,
            account := account,
            role := custom_role
          }
        )
      update invitation
      set { accepted := true };
    `;
    await this.$edgedb.client.query(query, {
      token: request.token,
      account_id: request.account_id,
    });
  }

  async createCustomRole(request: {
    org_id: string;
    name: string;
    permissions: string[];
  }): Promise<string> {
    const query = `
      insert auth::CustomRole {
        organization := (select auth::Organization filter .id = <uuid>$org_id),
        name := $name,
        permissions := array_agg(<auth::Permission>str_split($permissions, ','))
      }
    `;
    const result = await this.$edgedb.client.queryRequiredSingle(
      query,
      { org_id: request.org_id, name: request.name, permissions: request.permissions },
    ) as { id: string };
    return result.id;
  }

  async updateCustomRole(request: {
    role_id: string;
    permissions: string[];
  }): Promise<void> {
    const query = `
      update auth::CustomRole
      filter .id = <uuid>$role_id
      set {
        permissions := array_agg(<auth::Permission>str_split($permissions, ','))
      }
    `;
    await this.$edgedb.client.query(query, {
      role_id: request.role_id,
      permissions: request.permissions,
    });
  }

  async addMember(request: {
    org_id: string;
    account_id: string;
    role_id: string;
  }): Promise<void> {
    const query = `
      insert auth::Member {
        organization := (select auth::Organization filter .id = <uuid>$org_id),
        account := (select auth::Account filter .id = <uuid>$account_id),
        role := (select auth::CustomRole filter .id = <uuid>$role_id)
      }
    `;
    await this.$edgedb.client.query(query, {
      org_id: request.org_id,
      account_id: request.account_id,
      role_id: request.role_id,
    });
  }

  async removeMember(request: {
    org_id: string;
    account_id: string;
  }): Promise<void> {
    const query = `
      delete auth::Member
      filter .organization.id = <uuid>$org_id
        and .account.id = <uuid>$account_id
    `;
    await this.$edgedb.client.query(query, {
      org_id: request.org_id,
      account_id: request.account_id,
    });
  }

  async getOrganizationMembers(request: {
    org_id: string;
  }): Promise<any[]> {
    const query = `
      select auth::Member {
        account: { id, email },
        role: { name },
        joined_at
      }
      filter .organization.id = <uuid>$org_id
    `;
    return await this.$edgedb.client.query(query, { org_id: request.org_id });
  }
}
