import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetInvitationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_INVITATION = gql(`
  query getInvitation($id: ID!) {
    getInvitation(id: $id) {
      id
      email
      organizationId
      roleId
      accepted
      expiresAt
      token
    }
  }
`);

export const getInvitation = async (
  variables: QueryGetInvitationArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_INVITATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getInvitation;
    }
  } catch (error) {
    console.error("Error in getInvitation", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
