import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationRevokeInvitationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const REVOKE_INVITATION = gql(`
  mutation revokeInvitation($id: ID!) {
    revokeInvitation(id: $id)
  }
`);

export const revokeInvitation = async (
  variables: MutationRevokeInvitationArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: REVOKE_INVITATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.revokeInvitation;
    }
  } catch (error) {
    console.error("Error in revokeInvitation", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
