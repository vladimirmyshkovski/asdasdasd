import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import client from '../client';

const GET_TELEGRAM_CHANNELS_BY_ACCOUNT = gql(`
  query getTelegramChannelsByAccount {
    getTelegramChannelsByAccount {
      id,
      active,
      accessHash,
      account,
      channelId,
      raw,
      selected,
      username
    }
  }
`);

export const getTelegramChannelsByAccount = async (options: { token: string }) => {
  const { token } = options;
  const { loading, data } = useQuery(GET_TELEGRAM_CHANNELS_BY_ACCOUNT, {
    context: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    client
  });
  if (!loading && data) {
    return data.getTelegramChannelsByAccount;
  }
  throw new Error();
};
