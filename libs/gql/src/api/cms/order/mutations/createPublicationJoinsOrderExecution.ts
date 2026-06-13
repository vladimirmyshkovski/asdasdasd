import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePublicationJoinsOrderExecutionArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PUBLICATION_JOINS_ORDER_EXECUTION = gql(`
  mutation createPublicationJoinsOrderExecution(
    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!
  ) {
      createPublicationJoinsOrderExecution(
        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData
      ) {
        id
      }
    }
`);

export const createPublicationJoinsOrderExecution = async (
  variables: MutationCreatePublicationJoinsOrderExecutionArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION_JOINS_ORDER_EXECUTION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPublicationJoinsOrderExecution;
    }
  } catch (error) {
    console.error("Error in createPublicationJoinsOrderExecution", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
