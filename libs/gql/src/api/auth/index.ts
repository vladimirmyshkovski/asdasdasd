import { OrganizationGraphApiClient } from "./organization";
import { TeamGraphApiClient } from "./team";
import { MemberGraphApiClient } from "./member";
import { CustomRoleGraphApiClient } from "./custom-role";
import { InvitationGraphApiClient } from "./invitation";

export * from "./account";
export * from "./apikey";
export * from "./organization";
export * from "./team";
export * from "./member";
export * from "./custom-role";
export * from "./invitation";

export class AuthGraphApiClient {
  token: string;
  organization: OrganizationGraphApiClient;
  team: TeamGraphApiClient;
  member: MemberGraphApiClient;
  customRole: CustomRoleGraphApiClient;
  invitation: InvitationGraphApiClient;

  constructor(options: { token: string }) {
    this.token = options.token;
    this.organization = new OrganizationGraphApiClient(options);
    this.team = new TeamGraphApiClient(options);
    this.member = new MemberGraphApiClient(options);
    this.customRole = new CustomRoleGraphApiClient(options);
    this.invitation = new InvitationGraphApiClient(options);
  }
}
