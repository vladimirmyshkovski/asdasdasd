import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { MutationCreateTelegramChannelsArgs } from '../../../../__generated__/graphql';
import { client } from '../../../client';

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
  try {
    const { data } = await client.mutate({
      mutation: CREATE_TELEGRAM_CHANNELS,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (data) {
      return data.createTelegramChannels;
    }
  } catch (error) {
    console.error('Error in createTelegramChannels', error);
    throw new GraphQLError(error);
  }
};
