import { AccountController } from '@api/auth/account/account.controller';
import { CustomRoleController } from '@api/auth/customrole/customrole.controller';
import { InvitationController } from '@api/auth/invitation/invitation.controller';
import { MemberController } from '@api/auth/member/member.controller';
import { OrganizationController } from '@api/auth/organization/organization.controller';
import { TeamController } from '@api/auth/team/team.controller';

// The throttler decorator stores its options as handler metadata; asserting it
// here locks the per-endpoint budgets without creating 20 rows per endpoint.
const LIMIT = 'THROTTLER:LIMITdefault';
const TTL = 'THROTTLER:TTLdefault';

const CASES: Array<[string, object, string, number]> = [
  ['PATCH /account', AccountController.prototype, 'updateAccount', 10],
  ['POST /customroles', CustomRoleController.prototype, 'createCustomRole', 20],
  ['POST /invitations', InvitationController.prototype, 'createInvitation', 20],
  [
    'POST /invitations/accept',
    InvitationController.prototype,
    'acceptInvitation',
    10,
  ],
  ['POST /members', MemberController.prototype, 'createMember', 20],
  [
    'POST /organizations',
    OrganizationController.prototype,
    'createOrganization',
    20,
  ],
  [
    'POST /organizations/check-permission',
    OrganizationController.prototype,
    'checkPermission',
    60,
  ],
  [
    'POST /organizations/:id/leave',
    OrganizationController.prototype,
    'leaveOrganization',
    10,
  ],
  ['POST /teams', TeamController.prototype, 'createTeam', 20],
];

describe('auth per-endpoint throttles', () => {
  it.each(CASES)(
    '%s has an explicit throttle',
    (_name, proto, method, limit) => {
      const handler = (proto as Record<string, unknown>)[method];

      expect(Reflect.getMetadata(LIMIT, handler)).toBe(limit);
      expect(Reflect.getMetadata(TTL, handler)).toBe(60_000);
    },
  );
});
