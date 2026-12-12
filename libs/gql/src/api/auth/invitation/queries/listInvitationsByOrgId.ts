import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryListInvitationsByOrgIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const LIST_INVITATIONS_BY_ORG_ID = gql(`
  query listInvitationsByOrgId($organizationId: ID!) {
    listInvitationsByOrgId(organizationId: $organizationId) {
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

export const listInvitationsByOrgId = async (
  variables: QueryListInvitationsByOrgIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: LIST_INVITATIONS_BY_ORG_ID,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.listInvitationsByOrgId;
    }
  } catch (error) {
    console.error("Error in listInvitationsByOrgId", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
