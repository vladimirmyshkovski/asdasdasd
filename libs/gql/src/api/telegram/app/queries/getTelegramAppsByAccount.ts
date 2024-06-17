import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const GET_TELEGRAM_APPS_BY_ACCOUNT = gql(`
  query getTelegramAppsByAccount {
    getTelegramAppsByAccount {
      id,
      apiId,
      apiHash,
      phone
    }
  }
`);

export const getTelegramAppsByAccount = async (options: { token: string }) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TELEGRAM_APPS_BY_ACCOUNT,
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
      return data.getTelegramAppsByAccount;
    }
  } catch (error) {
    console.error('Error in getTelegramAppsByAccount', error);
    throw new GraphQLError(error);
  }
};
