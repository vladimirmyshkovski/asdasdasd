import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetInvitationByTokenArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_INVITATION_BY_TOKEN = gql(`
  query getInvitationByToken($token: String!) {
    getInvitationByToken(token: $token) {
      id,
      email,
      organizationId,
      roleId,
      accepted,
      expiresAt,
      token
    }
  }
`);

export const getInvitationByToken = async (
  variables: QueryGetInvitationByTokenArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_INVITATION_BY_TOKEN,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.getInvitationByToken;
    }
  } catch (error) {
    console.error("Error in getInvitationByToken", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
