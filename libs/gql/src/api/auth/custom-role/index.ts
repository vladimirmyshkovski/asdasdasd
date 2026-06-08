import {
  MutationCreateRoleArgs,
  MutationUpdateRoleArgs,
} from "../../../__generated__/graphql";
import { createRole, updateRole } from "./mutations";
import { listRolesByOrgId } from "./queries";

export class CustomRoleGraphApiClient {
  token: string;

  constructor(options: { token: string }) {
    this.token = options.token;
  }

  public async create(variables: MutationCreateRoleArgs) {
    return await createRole(variables, { token: this.token });
  }

  public async update(variables: MutationUpdateRoleArgs) {
    return await updateRole(variables, { token: this.token });
  }

  public async listByOrgId(organizationId: string) {
    return await listRolesByOrgId({ organizationId }, { token: this.token });
  }
}

export { createRole, updateRole, listRolesByOrgId };
