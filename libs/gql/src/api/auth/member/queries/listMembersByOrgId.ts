import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryListMembersByOrgIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const LIST_MEMBERS_BY_ORG_ID = gql(`
  query listMembersByOrgId($organizationId: ID!) {
    listMembersByOrgId(organizationId: $organizationId) {
      id,
      accountId,
      email,
      roleId,
      roleName,
      joinedAt
    }
  }
`);

export const listMembersByOrgId = async (
  variables: QueryListMembersByOrgIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: LIST_MEMBERS_BY_ORG_ID,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.listMembersByOrgId;
    }
  } catch (error) {
    console.error("Error in listMembersByOrgId", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
