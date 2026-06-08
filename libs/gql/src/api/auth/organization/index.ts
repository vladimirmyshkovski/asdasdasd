import {
  MutationCreateOrganizationArgs,
  MutationUpdateOrganizationArgs,
} from "../../../__generated__/graphql";
import { createOrganization, updateOrganization } from "./mutations";
import { getOrganization, getOrganizations } from "./queries";

export class OrganizationGraphApiClient {
  token: string;

  constructor(options: { token: string }) {
    this.token = options.token;
  }

  public async create(variables: MutationCreateOrganizationArgs) {
    return await createOrganization(variables, { token: this.token });
  }

  public async update(variables: MutationUpdateOrganizationArgs) {
    return await updateOrganization(variables, { token: this.token });
  }

  public async getById(id: string) {
    return await getOrganization({ id }, { token: this.token });
  }

  public async getByAccount(accountId: string) {
    return await getOrganizations({ accountId }, { token: this.token });
  }
}

export {
  createOrganization,
  updateOrganization,
  getOrganization,
  getOrganizations,
};
