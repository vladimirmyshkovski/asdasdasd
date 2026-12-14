import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationUpdateMemberArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_MEMBER = gql(`
  mutation updateMember($id: ID!, $roleId: ID!) {
    updateMember(id: $id, roleId: $roleId) {
      id,
      accountId,
      email,
      roleId,
      roleName,
      joinedAt
    }
  }
`);

export const updateMember = async (
  variables: MutationUpdateMemberArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_MEMBER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updateMember;
    }
  } catch (error) {
    console.error("Error in updateMember", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
