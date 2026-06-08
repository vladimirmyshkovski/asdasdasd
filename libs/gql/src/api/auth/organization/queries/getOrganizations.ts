import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetOrganizationsArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const GET_ORGANIZATIONS = gql(`
  query getOrganizations($accountId: ID!) {
    getOrganizations(accountId: $accountId) {
      id,
      name,
      description,
      createdAt
    }
  }
`);

export const getOrganizations = async (
  variables: QueryGetOrganizationsArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_ORGANIZATIONS,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (error) {
      console.error("Error in getOrganizations", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getOrganizations;
    }
  } catch (error) {
    console.error("Error in getOrganizations", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
