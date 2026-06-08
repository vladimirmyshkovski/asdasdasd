import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationUpdateTeamArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_TEAM = gql(`
  mutation updateTeam($updateTeamData: UpdateTeamInput!) {
    updateTeam(updateTeamData: $updateTeamData) {
      id,
      name,
      description,
      organizationId,
      createdAt
    }
  }
`);

export const updateTeam = async (
  variables: MutationUpdateTeamArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_TEAM,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updateTeam;
    }
  } catch (error) {
    console.error("Error in updateTeam", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
