import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import type { QueryGetTelegramAppByIdArgs } from '../../../../__generated__/graphql';
import { client } from '../../../client';

const GET_TELEGRAM_APP_BY_ID = gql(`
  query getTelegramAppById($id: String!) {
    getTelegramAppById (id: $id) {
      id,
      apiId,
      apiHash,
      account,    
      active,
      phone 
    }
  }
`);

export const getTelegramAppById = async (
  variables: QueryGetTelegramAppByIdArgs,
  options: {
    token: string;
  }
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TELEGRAM_APP_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (error) {
      console.error('Error in getTelegramAppsByAccount', error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getTelegramAppById;
    }
  } catch (error) {
    console.error('Error in getTelegramAppsById', error);
    throw new GraphQLError(error);
  }
};
