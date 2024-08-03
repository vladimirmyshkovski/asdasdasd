import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';
import type { QueryGetAdminedPublicChannelsByIdArgs } from '../../../../__generated__/graphql';
import { FetchPolicy } from '@apollo/client/core';

const GET_TELEGRAM_APP_ADMINED_PUBLIC_CHANNELS_BY_ID = gql(`
  query getAdminedPublicChannelsById($id: String!) {
    getAdminedPublicChannelsById (id: $id) {
      title,
      participantsCount,
      username,
      accessHash,
      creator,
      channelId,
      date
    }
  }
`);

export const getTelegramAppAdminedPublicChannelsById = async (
  variables: QueryGetAdminedPublicChannelsByIdArgs,
  options: { token: string; fetchPolicy: FetchPolicy }
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TELEGRAM_APP_ADMINED_PUBLIC_CHANNELS_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      },
      fetchPolicy
    });
    if (error) {
      console.error('Error in getTelegramAppsByAccount', error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getAdminedPublicChannelsById;
    }
  } catch (error) {
    console.error('Error in getTelegramAppsById', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
