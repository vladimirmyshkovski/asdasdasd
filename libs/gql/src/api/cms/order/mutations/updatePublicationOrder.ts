import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationUpdatePublicationOrderArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_PUBLICATION_ORDER = gql(`
  mutation updatePublicationOrder($updatePublicationOrderData: UpdatePublicationOrderInput!) {
    updatePublicationOrder(updatePublicationOrderData: $updatePublicationOrderData) {
      id,
      status,
      startDate,
      endDate
    }
  }
`);

export const updatePublicationOrder = async (
  variables: MutationUpdatePublicationOrderArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_PUBLICATION_ORDER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updatePublicationOrder;
    }
  } catch (error) {
    console.error("Error in updatePublicationOrder", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
