import { CreateContentMutationVariables } from "../__generated__/graphql";
import { CmsGraphApiClient } from "./cms";

export * from "./media";
export * from "./cms";
export * from "./telegram";
export * from "./payment";

export class GraphApiClient {
  token: string;
  private cmsClient: CmsGraphApiClient;

  constructor(options: { token: string }) {
    this.token = options.token;
    this.cmsClient = new CmsGraphApiClient(options);
  }

  public async createContent(variables: CreateContentMutationVariables) {
    return await this.cmsClient.createContent(variables);
  }
}
