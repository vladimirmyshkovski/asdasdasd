import { CreateContentMutationVariables } from 'libs/gql/src/__generated__/graphql';
import { createContent } from './mutations';

export class ContentGraphApiClient {
  token: string;

  constructor(options: { token: string }) {
    this.token = options.token;
  }

  public async create(variables: CreateContentMutationVariables) {
    return await createContent(variables, { token: this.token });
  }
}

export { createContent };
