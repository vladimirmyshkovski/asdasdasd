import { useQuery } from '@apollo/client';
import { gql } from '../../__generated__';
import type { QueryPresignedGetObjectArgs } from '../../__generated__/graphql';
import client from '../client';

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
  const { loading, data } = useQuery(PRESIGNED_GET_OBJECT, {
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

// await presignedGetObject({ presignedGetObject: { bucketName: '', objectName: '' } }, { token: '' });
