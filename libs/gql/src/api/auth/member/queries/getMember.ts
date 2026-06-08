import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetMemberArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const GET_MEMBER = gql(`
  query getMember($id: ID!) {
    getMember(id: $id) {
      accountId,
      email,
      joinedAt,
      role
    }
  }
`);

export const getMember = async (
  variables: QueryGetMemberArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_MEMBER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (error) {
      console.error("Error in getMember", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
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
