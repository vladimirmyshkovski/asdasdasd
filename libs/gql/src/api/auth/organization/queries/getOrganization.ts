import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetOrganizationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_ORGANIZATION = gql(`
  query getOrganization($id: ID!) {
    getOrganization(id: $id) {
      id,
      name,
      description,
      createdAt
    }
  }
`);

export const getOrganization = async (
  variables: QueryGetOrganizationArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_ORGANIZATION,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.getOrganization;
    }
  } catch (error) {
    console.error("Error in getOrganization", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
