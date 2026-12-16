import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationUpdatePublicationOrderExecutionArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_PUBLICATION_ORDER_EXECUTION = gql(`
  mutation updatePublicationOrderExecution($updatePublicationOrderExecutionData: UpdatePublicationOrderExecutionInput!) {
    updatePublicationOrderExecution(updatePublicationOrderExecutionData: $updatePublicationOrderExecutionData) {
      id,
      status,
      startDate,
      endDate,
      actor {
        platform,
        actorId
      },
      order {
        id
      }
    }
  }
`);

export const updatePublicationOrderExecution = async (
  variables: MutationUpdatePublicationOrderExecutionArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_PUBLICATION_ORDER_EXECUTION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updatePublicationOrderExecution;
    }
  } catch (error) {
    console.error("Error in updatePublicationOrderExecution", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
