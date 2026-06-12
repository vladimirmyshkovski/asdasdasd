import {
  MutationUpdateMemberArgs,
  MutationDeleteMemberArgs,
} from "../../../__generated__/graphql";
import { deleteMember, updateMember } from "./mutations";
import { getMember, listMembersByOrgId } from "./queries";

export class MemberGraphApiClient {
  token: string;

  constructor(options: { token: string }) {
    this.token = options.token;
  }

  public async deleteById(variables: MutationDeleteMemberArgs) {
    return await deleteMember(variables, { token: this.token });
  }

  public async update(variables: MutationUpdateMemberArgs) {
    return await updateMember(variables, { token: this.token });
  }

  public async getById(id: string) {
    return await getMember({ id }, { token: this.token });
  }

  public async listByOrgId(organizationId: string) {
    return await listMembersByOrgId({ organizationId }, { token: this.token });
  }
}

export { deleteMember, updateMember, getMember, listMembersByOrgId };
