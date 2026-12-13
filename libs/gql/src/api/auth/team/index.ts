import {
  MutationCreateTeamArgs,
  MutationUpdateTeamArgs,
  MutationDeleteTeamArgs,
} from "../../../__generated__/graphql";
import { createTeam, updateTeam, deleteTeam } from "./mutations";
import { getTeamById, getTeamsByOrgId } from "./queries";

export class TeamGraphApiClient {
  token: string;

  constructor(options: { token: string }) {
    this.token = options.token;
  }

  public async create(variables: MutationCreateTeamArgs) {
    return await createTeam(variables, { token: this.token });
  }

  public async update(variables: MutationUpdateTeamArgs) {
    return await updateTeam(variables, { token: this.token });
  }

  public async deleteById(variables: MutationDeleteTeamArgs) {
    return await deleteTeam(variables, { token: this.token });
  }

  public async getByOrgId(organizationId: string) {
    return await getTeamsByOrgId({ organizationId }, { token: this.token });
  }
}

export { createTeam, updateTeam, deleteTeam, getTeamById, getTeamsByOrgId };
