import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { QueryGetTelegramBotsByAccountArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_TELEGRAM_BOTS_BY_ACCOUNT = gql(`
  query getTelegramBotsByAccount($organizationId: ID!) {
    getTelegramBotsByAccount(organizationId: $organizationId) {
      id,
      name,
      organizationId
    }
  }
`);

export const getTelegramBotsByAccount = async (
  variables: QueryGetTelegramBotsByAccountArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_TELEGRAM_BOTS_BY_ACCOUNT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getTelegramBotsByAccount;
    }
  } catch (error) {
    console.error("Error in getTelegramBotsByAccount", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
