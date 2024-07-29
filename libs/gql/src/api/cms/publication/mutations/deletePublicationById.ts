import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const DELETE_PUBLICATION_BY_ID = gql(`
  mutation deletePublicationById($id: String!) {
    deletePublicationById(id: $id) {
      id
    }
  }
`);

export const deletePublicationById = async (
  variables: { id: string },
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_PUBLICATION_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (data) {
      return data.deletePublicationById;
    }
  } catch (error) {
    console.error('Error in deletePublicationById', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
