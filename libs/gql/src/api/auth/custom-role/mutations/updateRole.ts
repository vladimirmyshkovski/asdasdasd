import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationUpdateRoleArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_ROLE = gql(`
  mutation updateRole($updateRoleData: UpdateRoleInput!) {
    updateRole(updateRoleData: $updateRoleData) {
      id,
      name,
      permissions
    }
  }
`);

export const updateRole = async (
  variables: MutationUpdateRoleArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_ROLE,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updateRole;
    }
  } catch (error) {
    console.error("Error in updateRole", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
