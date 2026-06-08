import { CreateContentMutationVariables } from "../__generated__/graphql";
import { CmsGraphApiClient } from "./cms";
import { AuthGraphApiClient } from "./auth";

export * from "./media";
export * from "./cms";
export * from "./telegram";
export * from "./payment";
export * from "./auth";

export class GraphApiClient {
  token: string;
  private cmsClient: CmsGraphApiClient;
  private authClient: AuthGraphApiClient;

  constructor(options: { token: string }) {
    this.token = options.token;
    this.cmsClient = new CmsGraphApiClient(options);
    this.authClient = new AuthGraphApiClient(options);
  }

  public async createContent(variables: CreateContentMutationVariables) {
    return await this.cmsClient.createContent(variables);
  }

  public get auth() {
    return this.authClient;
  }
}
