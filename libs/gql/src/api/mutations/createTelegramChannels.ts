import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import { MutationCreateTelegramChannelsArgs } from '../../__generated__/graphql';
import client from '../client';

const CREATE_TELEGRAM_CHANNELS = gql(`
  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {
    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {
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

export const createTelegramChannels = async (
  variables: MutationCreateTelegramChannelsArgs,
  options: { token: string }
) => {
  const { token } = options;
  const { loading, data } = useQuery(CREATE_TELEGRAM_CHANNELS, {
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
