import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import type { QueryPresignedGetObjectArgs } from '../../__generated__/graphql';
import client from '../client';

const PRESIGNED_PUT_OBJECT = gql(`
  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {
    presignedPutObject(presignedPutObject: $presignedPutObject) {
      url
    }
  }
`);

export const presignedPutObject = async (
  variables: QueryPresignedGetObjectArgs,
  options: {
    token: string;
  }
) => {
  const { token } = options;
  const { loading, data } = useQuery(PRESIGNED_PUT_OBJECT, {
    variables,
    context: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    client
  });
  if (!loading && data) {
    return data;
  }
  throw new Error();
};

// await presignedPutObject({ presignedPutObject: { bucketName: '', objectName: '' } }, { token: '' });
