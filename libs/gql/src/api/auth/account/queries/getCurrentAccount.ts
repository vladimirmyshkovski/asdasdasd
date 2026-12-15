import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_CURRENT_ACCOUNT = gql(`
  query getCurrentAccount {
    getCurrentAccount {
      id,
      email,
      name,
      avatarUrl,
      memberships {
        organizationId,
        organizationName,
        roleId,
        roleName,
        permissions
      }
    }
  }
`);

/** The session account; the tenant (first organization) is resolved from it. */
export const getCurrentAccount = async (options: {
  token: string;
  fetchPolicy?: FetchPolicy;
}) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_CURRENT_ACCOUNT,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getCurrentAccount;
    }
  } catch (error) {
    console.error("Error in getCurrentAccount", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
