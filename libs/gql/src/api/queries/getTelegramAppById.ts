import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import type { QueryGetTelegramAppByIdArgs } from '../../__generated__/graphql';
import client from '../client';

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
  const { loading, data } = useQuery(GET_TELEGRAM_APP_BY_ID, {
    variables,
    context: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    client
  });
  if (!loading && data) {
    return data[0];
  }
  throw new Error();
};
