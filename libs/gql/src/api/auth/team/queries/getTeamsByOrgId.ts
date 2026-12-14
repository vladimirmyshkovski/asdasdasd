import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetTeamsByOrgIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_TEAMS_BY_ORG_ID = gql(`
  query getTeamsByOrgId($organizationId: ID!) {
    getTeamsByOrgId(organizationId: $organizationId) {
      id,
      name,
      slug,
      description,
      organizationId,
      isPublic,
      createdAt,
      members {
        accountId,
        joinedAt,
        role
      }
    }
  }
`);

export const getTeamsByOrgId = async (
  variables: QueryGetTeamsByOrgIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_TEAMS_BY_ORG_ID,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.getTeamsByOrgId;
    }
  } catch (error) {
    console.error("Error in getTeamsByOrgId", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
