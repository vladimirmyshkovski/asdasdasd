import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationDeleteRoleArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const DELETE_ROLE = gql(`
  mutation deleteRole($id: ID!) {
    deleteRole(id: $id)
  }
`);

export const deleteRole = async (
  variables: MutationDeleteRoleArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_ROLE,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deleteRole;
    }
  } catch (error) {
    console.error("Error in deleteRole", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
