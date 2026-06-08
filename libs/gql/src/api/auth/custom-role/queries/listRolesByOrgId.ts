import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryListRolesByOrgIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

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
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: LIST_ROLES_BY_ORG_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (error) {
      console.error("Error in listRolesByOrgId", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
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
