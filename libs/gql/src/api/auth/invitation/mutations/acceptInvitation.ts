import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationAcceptInvitationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const ACCEPT_INVITATION = gql(`
  mutation acceptInvitation($token: String!) {
    acceptInvitation(token: $token)
  }
`);

export const acceptInvitation = async (
  variables: MutationAcceptInvitationArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: ACCEPT_INVITATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.acceptInvitation;
    }
  } catch (error) {
    console.error("Error in acceptInvitation", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
