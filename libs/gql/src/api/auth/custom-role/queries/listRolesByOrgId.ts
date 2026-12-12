import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryListRolesByOrgIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const LIST_ROLES_BY_ORG_ID = gql(`
  query listRolesByOrgId($organizationId: ID!) {
    listRolesByOrgId(organizationId: $organizationId) {
      id,
      name,
      permissions
    }
  }
`);

export const listRolesByOrgId = async (
  variables: QueryListRolesByOrgIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: LIST_ROLES_BY_ORG_ID,
      variables,
      fetchPolicy,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.listRolesByOrgId;
    }
  } catch (error) {
    console.error("Error in listRolesByOrgId", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
