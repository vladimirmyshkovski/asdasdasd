import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateTeamArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_TEAM = gql(`
  mutation createTeam($createTeamData: CreateTeamInput!) {
    createTeam(createTeamData: $createTeamData) {
      id,
      name,
      description,
      organizationId,
      createdAt
    }
  }
`);

export const createTeam = async (
  variables: MutationCreateTeamArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_TEAM,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createTeam;
    }
  } catch (error) {
    console.error("Error in createTeam", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
