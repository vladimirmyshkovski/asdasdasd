import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationDeleteTeamArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const DELETE_TEAM = gql(`
  mutation deleteTeam($id: ID!) {
    deleteTeam(id: $id)
  }
`);

export const deleteTeam = async (
  variables: MutationDeleteTeamArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_TEAM,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deleteTeam;
    }
  } catch (error) {
    console.error("Error in deleteTeam", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
