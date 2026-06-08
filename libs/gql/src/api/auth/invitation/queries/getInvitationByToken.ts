import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetInvitationByTokenArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const GET_INVITATION_BY_TOKEN = gql(`
  query getInvitationByToken($token: String!) {
    getInvitationByToken(token: $token) {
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

export const getInvitationByToken = async (
  variables: QueryGetInvitationByTokenArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_INVITATION_BY_TOKEN,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (error) {
      console.error("Error in getInvitationByToken", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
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
