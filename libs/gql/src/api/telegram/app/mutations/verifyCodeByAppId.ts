import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const VERIFY_CODE_BY_APP_ID = gql(`
  mutation verifyCodeByAppId($id: String!, $code: String!) {
    verifyCodeByAppId(id: $id, code: $code) {
      verified
    }
  }
`);

export const verifyCodeByAppId = async (
  variables: { id: string; code: string },
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: VERIFY_CODE_BY_APP_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (data) {
      return data.verifyCodeByAppId;
    }
  } catch (error) {
    console.error('Error in verifyCodeByAppId', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
