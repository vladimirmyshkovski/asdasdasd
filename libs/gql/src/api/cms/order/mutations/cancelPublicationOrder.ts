import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationCancelPublicationOrderArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CANCEL_PUBLICATION_ORDER = gql(`
  mutation cancelPublicationOrder($id: ID!) {
    cancelPublicationOrder(id: $id) {
      id,
      status
    }
  }
`);

export const cancelPublicationOrder = async (
  variables: MutationCancelPublicationOrderArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CANCEL_PUBLICATION_ORDER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.cancelPublicationOrder;
    }
  } catch (error) {
    console.error("Error in cancelPublicationOrder", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
