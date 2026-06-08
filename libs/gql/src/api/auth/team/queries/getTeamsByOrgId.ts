import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetTeamsByOrgIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const GET_TEAMS_BY_ORG_ID = gql(`
  query getTeamsByOrgId($organizationId: ID!) {
    getTeamsByOrgId(organizationId: $organizationId) {
      id,
      name,
      description,
      organizationId,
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
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TEAMS_BY_ORG_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (error) {
      console.error("Error in getTeamsByOrgId", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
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
