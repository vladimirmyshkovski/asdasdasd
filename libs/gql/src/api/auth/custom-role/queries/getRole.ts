import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetRoleArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_ROLE = gql(`
  query getRole($id: ID!) {
    getRole(id: $id) {
      id
      name
      permissions
    }
  }
`);

export const getRole = async (
  variables: QueryGetRoleArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_ROLE,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getRole;
    }
  } catch (error) {
    console.error("Error in getRole", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
