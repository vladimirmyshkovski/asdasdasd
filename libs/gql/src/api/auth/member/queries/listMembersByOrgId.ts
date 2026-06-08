import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryListMembersByOrgIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const LIST_MEMBERS_BY_ORG_ID = gql(`
  query listMembersByOrgId($organizationId: ID!) {
    listMembersByOrgId(organizationId: $organizationId) {
      accountId,
      email,
      joinedAt,
      role
    }
  }
`);

export const listMembersByOrgId = async (
  variables: QueryListMembersByOrgIdArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: LIST_MEMBERS_BY_ORG_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (error) {
      console.error("Error in listMembersByOrgId", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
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
