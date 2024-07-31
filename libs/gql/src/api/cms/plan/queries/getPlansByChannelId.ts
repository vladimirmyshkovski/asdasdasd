import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { QueryGetPlansByChannelIdArgs } from '../../../../__generated__/graphql';
import { client } from '../../../client';

const GET_PLANS_BY_CHANNEL_ID = gql(`
  query getPlansByChannelId($channelId: String!) {
    getPlansByChannelId(channelId: $channelId) {
      id,
      name
    }
  }
`);

export const getPlansByChannelId = async (
  variables: QueryGetPlansByChannelIdArgs,
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PLANS_BY_CHANNEL_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (error) {
      console.error('Error in getPlansByChannel', error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getPlansByChannelId;
    }
  } catch (error) {
    console.error('Error in getPlansByChannel', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
