import { GraphQLError } from "graphql";
import { FetchPolicy } from "@apollo/client/core";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const GET_TELEGRAM_CHANNEL_BY_ID = gql(`
  query getTelegramChannelById($id: ID!) {
    getTelegramChannelById(id: $id) {
      id,
      accessHash,
      account,
      channelId,
      selected,
      username,
      info {
        blocked,
        hiddenPrehistory,
        antispam,
        participantsHidden,
        about,
        participantsCount,
        adminsCount,
        kickedCount,
        bannedCount,
        onlineCount,
        unreadCount,
        pinnedMsgId,
        linkedChatId
      },
      history {
        id,
        type,
        text,
        reactions {
          count,
          reactionEmoji {
            type,
            emoji
          }
        }
      }
    }
  }
`);

export const getTelegramChannelById = async (
  variables: { id: string },
  options: {
    token: string;
    fetchPolicy?: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TELEGRAM_CHANNEL_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (error) {
      console.error("Error in getTelegramChannelById", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getTelegramChannelById;
    }
  } catch (error) {
    console.error("Error in getTelegramChannelById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
