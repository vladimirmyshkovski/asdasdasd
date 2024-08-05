"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTelegramChannelById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_TELEGRAM_CHANNEL_BY_ID = (0, __generated__1.gql)(`
  query getTelegramChannelById($id: ID!, $offset: Int, $limit: Int) {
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
      history (offset: $offset, limit: $limit){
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
const getTelegramChannelById = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_TELEGRAM_CHANNEL_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            fetchPolicy
        });
        if (error) {
            console.error('Error in getTelegramChannelById', error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getTelegramChannelById;
        }
    }
    catch (error) {
        console.error('Error in getTelegramChannelById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getTelegramChannelById = getTelegramChannelById;
//# sourceMappingURL=getTelegramChannelById.js.map