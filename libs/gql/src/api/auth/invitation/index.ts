import {
  MutationCreateInvitationArgs,
  MutationRevokeInvitationArgs,
} from "../../../__generated__/graphql";
import {
  createInvitation,
  acceptInvitation,
  revokeInvitation,
} from "./mutations";
import {
  getInvitation,
  getInvitationByToken,
  listInvitationsByOrgId,
} from "./queries";

export class InvitationGraphApiClient {
  token: string;

  constructor(options: { token: string }) {
    this.token = options.token;
  }

  public async create(variables: MutationCreateInvitationArgs) {
    return await createInvitation(variables, { token: this.token });
  }

  public async accept(token: string) {
    return await acceptInvitation({ token }, { token: this.token });
  }

  public async get(id: string) {
    return await getInvitation({ id }, { token: this.token });
  }

  public async revoke(variables: MutationRevokeInvitationArgs) {
    return await revokeInvitation(variables, { token: this.token });
  }

  public async getByToken(token: string) {
    return await getInvitationByToken({ token }, { token: this.token });
  }

  public async listByOrgId(organizationId: string) {
    return await listInvitationsByOrgId(
      { organizationId },
      { token: this.token },
    );
  }
}

export {
  createInvitation,
  acceptInvitation,
  revokeInvitation,
  getInvitation,
  getInvitationByToken,
  listInvitationsByOrgId,
};
