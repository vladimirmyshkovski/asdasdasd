import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import { MutationCreateTelegramAppArgs } from '../../__generated__/graphql';
import client from '../client';

const CREATE_TELEGRAM_APP = gql(`
  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {
    createTelegramApp(createTelegramAppData: $createTelegramAppData) {
      id,
    }
  }
`);

export const createTelegramApp = async (
  variables: MutationCreateTelegramAppArgs,
  options: { token: string }
) => {
  const { token } = options;
  const { loading, data } = useQuery(CREATE_TELEGRAM_APP, {
    variables,
    context: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    client
  });
  if (!loading && data) {
    return data.getTelegramAppByAccount;
  }
  throw new Error();
};
