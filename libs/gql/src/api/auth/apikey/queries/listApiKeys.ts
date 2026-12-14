import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryListApiKeysArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const LIST_API_KEYS = gql(`
  query listApiKeys($organizationId: String!) {
    listApiKeys(organizationId: $organizationId) {
      id
      name
      keyPrefix
      isActive
      createdAt
      lastUsedAt
      expiresAt
    }
  }
`);

export const listApiKeys = async (
  variables: QueryListApiKeysArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: LIST_API_KEYS,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.listApiKeys;
    }
  } catch (error) {
    console.error("Error in listApiKeys", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
