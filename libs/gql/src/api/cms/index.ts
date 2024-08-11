import { CreateContentMutationVariables } from '../../__generated__/graphql';
import { ContentGraphApiClient } from './content';

export * from './content';
export * from './plan';
export * from './publication';
export * from './order';

export class CmsGraphApiClient {
  token: string;
  private contentClient: ContentGraphApiClient;

  constructor(options: { token: string }) {
    this.token = options.token;
    this.contentClient = new ContentGraphApiClient(options);
  }

  public async createContent(variables: CreateContentMutationVariables) {
    return await this.contentClient.create(variables);
  }
}
