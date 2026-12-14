import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetMemberArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_MEMBER = gql(`
  query getMember($id: ID!) {
    getMember(id: $id) {
      id,
      accountId,
      email,
      roleId,
      roleName,
      joinedAt
    }
  }
`);

export const getMember = async (
  variables: QueryGetMemberArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_MEMBER,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.getMember;
    }
  } catch (error) {
    console.error("Error in getMember", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
