import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationUpdatePublicationByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_PUBLICATION_BY_ID = gql(`
  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {
    updatePublicationById(updatePublicationData: $updatePublicationData) {
      id
    }
  }
`);

export const updatePublicationById = async (
  variables: MutationUpdatePublicationByIdArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_PUBLICATION_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updatePublicationById;
    }
  } catch (error) {
    console.error("Error in updatePublicationById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
