import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePublicationViewsOrderExecutionArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PUBLICATION_VIEWS_ORDER_EXECUTION = gql(`
  mutation createPublicationViewsOrderExecution(
    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!
  ) {
      createPublicationViewsOrderExecution(
        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData
      ) {
        id
      }
    }
`);

export const createPublicationViewsOrderExecution = async (
  variables: MutationCreatePublicationViewsOrderExecutionArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION_VIEWS_ORDER_EXECUTION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPublicationViewsOrderExecution;
    }
  } catch (error) {
    console.error("Error in createPublicationViewsOrderExecution", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
