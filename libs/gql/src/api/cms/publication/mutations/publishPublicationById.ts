import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const PUBLISH_PUBLICATION_BY_ID = gql(`
  mutation publishPublicationById($id: String!) {
    publishPublicationById(id: $id) {
      id
    }
  }
`);

export const publishPublicationById = async (
  variables: { id: string },
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: PUBLISH_PUBLICATION_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (data) {
      return data.publishPublicationById;
    }
  } catch (error) {
    console.error('Error in publishPublicationById', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
