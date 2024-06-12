import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import client from '../client';

const GET_TELEGRAM_APPS_BY_ACCOUNT = gql(`
  query getTelegramAppsByAccount {
    getTelegramAppsByAccount {
      id,
    }
  }
`);

export const getTelegramAppsByAccount = async (options: { token: string }) => {
  const { token } = options;
  const { loading, data } = useQuery(GET_TELEGRAM_APPS_BY_ACCOUNT, {
    context: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    client
  });
  if (!loading && data) {
    return data.getTelegramAppsByAccount;
  }
  throw new Error();
};
