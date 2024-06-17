import { GraphQLError } from 'graphql';
import { gql } from '../../../__generated__';
import type { QueryPresignedPutObjectArgs } from '../../../__generated__/graphql';
import { client } from '../../client';

const PRESIGNED_PUT_OBJECT = gql(`
  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {
    presignedPutObject(presignedPutObject: $presignedPutObject) {
      url
    }
  }
`);

export const presignedPutObject = async (
  variables: QueryPresignedPutObjectArgs,
  options: {
    token: string;
  }
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: PRESIGNED_PUT_OBJECT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    return data.presignedPutObject;
  } catch (error) {
    console.error('Error in presignedPutObject', error);
    throw new GraphQLError(error);
  }
};

// await presignedPutObject({ presignedPutObject: { bucketName: '', objectName: '' } }, { token: '' });
