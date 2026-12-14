import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateApiKeyArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_API_KEY = gql(`
  mutation createApiKey($input: CreateApiKeyInput!) {
    createApiKey(input: $input) {
      id
      name
      key
      keyPrefix
      organizationId
      isActive
      createdAt
    }
  }
`);

export const createApiKey = async (
  variables: MutationCreateApiKeyArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_API_KEY,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createApiKey;
    }
  } catch (error) {
    console.error("Error in createApiKey", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
