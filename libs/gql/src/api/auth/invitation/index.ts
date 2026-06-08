import {
  MutationCreateInvitationArgs,
  MutationAcceptInvitationArgs,
} from "../../../__generated__/graphql";
import { createInvitation, acceptInvitation } from "./mutations";
import { getInvitationByToken, listInvitationsByOrgId } from "./queries";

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
  getInvitationByToken,
  listInvitationsByOrgId,
};
