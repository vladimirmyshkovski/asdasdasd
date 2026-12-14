import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationRevokeApiKeyArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const REVOKE_API_KEY = gql(`
  mutation revokeApiKey($id: String!, $organizationId: String!) {
    revokeApiKey(id: $id, organizationId: $organizationId)
  }
`);

export const revokeApiKey = async (
  variables: MutationRevokeApiKeyArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: REVOKE_API_KEY,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.revokeApiKey;
    }
  } catch (error) {
    console.error("Error in revokeApiKey", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
