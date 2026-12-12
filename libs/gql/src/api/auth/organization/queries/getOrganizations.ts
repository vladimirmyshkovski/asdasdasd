import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetOrganizationsArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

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
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_ORGANIZATIONS,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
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
