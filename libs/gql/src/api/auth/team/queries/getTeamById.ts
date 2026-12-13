import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetTeamByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_TEAM_BY_ID = gql(`
  query getTeamById($id: ID!) {
    getTeamById(id: $id) {
      id,
      name,
      slug,
      description,
      organizationId,
      isPublic,
      createdAt
    }
  }
`);

export const getTeamById = async (
  variables: QueryGetTeamByIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_TEAM_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getTeamById;
    }
  } catch (error) {
    console.error("Error in getTeamById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
