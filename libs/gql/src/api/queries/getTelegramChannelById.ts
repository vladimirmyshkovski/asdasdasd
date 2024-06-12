import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import { QueryGetTelegramChannelByIdArgs } from '../../__generated__/graphql';
import client from '../client';

const GET_TELEGRAM_CHANNEL_BY_ID = gql(`
  query getTelegramChannelById($id: String!) {
    getTelegramChannelById(id: $id) {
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

export const getTelegramChannelById = async (
  variables: QueryGetTelegramChannelByIdArgs,
  options: { token: string }
) => {
  const { token } = options;
  const { loading, data } = useQuery(GET_TELEGRAM_CHANNEL_BY_ID, {
    variables,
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
