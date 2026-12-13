import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATION_EMOJIS_ORDER_EXECUTIONS_BY_TELEGRAM_APP_ID = gql(`
  query getPublicationEmojisOrderExecutionsByActor($actor: ActorInput!) {
      getPublicationEmojisOrderExecutionsByActor(actor: $actor) {
        id,
        telegramAppId, 
        order { 
          id 
        }
      }
    }
`);

export const getPublicationEmojisOrderExecutionsByActor = async (
  variables: { actor: { platform: string; actorId: string } },
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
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
      return data.getPublicationEmojisOrderExecutionsByActor;
    }
  } catch (error) {
    console.error("Error in getPublicationEmojisOrderExecutionsByActor", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
