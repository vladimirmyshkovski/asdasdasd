import { GraphQLError } from 'graphql';
import { gql } from '../../../__generated__';
import type { QueryPresignedGetObjectArgs } from '../../../__generated__/graphql';
import { client } from '../../client';

const PRESIGNED_GET_OBJECT = gql(`
  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {
    presignedGetObject(presignedGetObject: $presignedGetObject) {
      url
    }
  }
`);

export const presignedGetObject = async (
  variables: QueryPresignedGetObjectArgs,
  options: {
    token: string;
  }
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: PRESIGNED_GET_OBJECT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    return data.presignedGetObject;
  } catch (error) {
    console.error('Error in presignedGetObject', error);
    throw new GraphQLError(error);
  }
};

// await presignedGetObject({ presignedGetObject: { bucketName: '', objectName: '' } }, { token: '' });
