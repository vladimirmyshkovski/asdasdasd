import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const GET_TELEGRAM_CHANNEL_BY_ID = gql(`
  query getTelegramChannelById($id: String!) {
    getTelegramChannelById(id: $id) {
      id,
      active,
      accessHash,
      account,
      app {
        id
      },
      channelId,
      raw,
      selected,
      username
    }
  }
`);

export const getTelegramChannelById = async (options: { token: string }) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TELEGRAM_CHANNEL_BY_ID,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (error) {
      console.error('Error in getTelegramChannelById', error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getTelegramChannelById;
    }
  } catch (error) {
    console.error('Error in getTelegramChannelById', error);
    throw new GraphQLError(error);
  }
};
