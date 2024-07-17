import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { QueryGetPlansByChannelArgs } from '../../../../__generated__/graphql';
import { client } from '../../../client';

const GET_PLANS_BY_CHANNEL = gql(`
  query getPlansByChannel($channel: String!) {
    getPlansByChannel(channel: $channel) {
      id,
      name
    }
  }
`);

export const getPlansByChannel = async (
  variables: QueryGetPlansByChannelArgs,
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PLANS_BY_CHANNEL,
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
      return data.getPlansByChannel;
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
