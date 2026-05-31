import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATION_EMOJIS_ORDER_EXECUTIONS_BY_TELEGRAM_APP_ID = gql(`
  query getPublicationEmojisOrderExecutionsByTelegramAppId($telegramAppId: String!) {
      getPublicationEmojisOrderExecutionsByTelegramAppId(telegramAppId: $telegramAppId) {
        id,
        telegramAppId, 
        order { 
          id 
        }
      }
    }
`);

export const getPublicationEmojisOrderExecutionsByTelegramAppId = async (
  variables: { telegramAppId: string },
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data, loading, error } = await client.query({
      query: GET_PUBLICATION_EMOJIS_ORDER_EXECUTIONS_BY_TELEGRAM_APP_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getPublicationEmojisOrderExecutionsByTelegramAppId;
    }
  } catch (error) {
    console.error("Error in getPublicationEmojisOrderExecutionById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
