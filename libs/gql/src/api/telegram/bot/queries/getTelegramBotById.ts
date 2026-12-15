import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { QueryGetTelegramBotByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_TELEGRAM_BOT_BY_ID = gql(`
  query getTelegramBotById($id: ID!, $organizationId: ID!) {
    getTelegramBotById(id: $id, organizationId: $organizationId) {
      id,
      name,
      organizationId
    }
  }
`);

export const getTelegramBotById = async (
  variables: QueryGetTelegramBotByIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_TELEGRAM_BOT_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getTelegramBotById;
    }
  } catch (error) {
    console.error("Error in getTelegramBotById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
