import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationDeleteMemberArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const DELETE_MEMBER = gql(`
  mutation deleteMember($id: ID!) {
    deleteMember(id: $id)
  }
`);

export const deleteMember = async (
  variables: MutationDeleteMemberArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_MEMBER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deleteMember;
    }
  } catch (error) {
    console.error("Error in deleteMember", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
