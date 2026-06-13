import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateInvitationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_INVITATION = gql(`
  mutation createInvitation($createInvitationData: CreateInvitationInput!) {
    createInvitation(createInvitationData: $createInvitationData) {
      id,
      email,
      organizationId,
      role,
      status,
      expiresAt,
      createdAt
    }
  }
`);

export const createInvitation = async (
  variables: MutationCreateInvitationArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_INVITATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createInvitation;
    }
  } catch (error) {
    console.error("Error in createInvitation", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
