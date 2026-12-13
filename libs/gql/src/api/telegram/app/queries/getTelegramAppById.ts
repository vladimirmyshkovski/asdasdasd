import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { QueryGetTelegramAppByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_TELEGRAM_APP_BY_ID = gql(`
  query getTelegramAppById($id: ID!) {
    getTelegramAppById (id: $id) {
      id,
      apiId,
      apiHash,
      organizationId,
      active,
      phone 
    }
  }
`);

export const getTelegramAppById = async (
  variables: QueryGetTelegramAppByIdArgs,
  options: {
    token: string;
    withAdminedPublicChannels?: boolean;
    withChannels?: boolean;
    fetchPolicy?: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;

  try {
    const { data } = await client.query({
      query: GET_TELEGRAM_APP_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getTelegramAppById;
    }
  } catch (error) {
    console.error("Error in getTelegramAppsById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
