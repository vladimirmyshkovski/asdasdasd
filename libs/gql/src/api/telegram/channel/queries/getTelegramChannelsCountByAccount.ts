import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const GET_TELEGRAM_CHANNELS_COUNT_BY_ACCOUNT = gql(`
  query getTelegramChannelsCountByAccount {
    getTelegramChannelsCountByAccount {
      count
    }
  }
`);

export const getTelegramChannelsCountByAccount = async (options: { token: string }) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TELEGRAM_CHANNELS_COUNT_BY_ACCOUNT,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (error) {
      console.error('Error in getTelegramChannelsCountByAccount', error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getTelegramChannelsCountByAccount;
    }
  } catch (error) {
    console.error('Error in getTelegramChannelsCountByAccount', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
