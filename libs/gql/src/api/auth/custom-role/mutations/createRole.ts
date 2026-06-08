import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateRoleArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_ROLE = gql(`
  mutation createRole($createRoleData: CreateRoleInput!) {
    createRole(createRoleData: $createRoleData) {
      id,
      name,
      permissions
    }
  }
`);

export const createRole = async (
  variables: MutationCreateRoleArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_ROLE,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createRole;
    }
  } catch (error) {
    console.error("Error in createRole", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
