import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationCancelPublicationOrderExecutionArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CANCEL_PUBLICATION_ORDER_EXECUTION = gql(`
  mutation cancelPublicationOrderExecution($id: ID!) {
    cancelPublicationOrderExecution(id: $id) {
      id,
      status
    }
  }
`);

export const cancelPublicationOrderExecution = async (
  variables: MutationCancelPublicationOrderExecutionArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CANCEL_PUBLICATION_ORDER_EXECUTION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.cancelPublicationOrderExecution;
    }
  } catch (error) {
    console.error("Error in cancelPublicationOrderExecution", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
