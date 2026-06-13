import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePublicationEmojisOrderExecutionArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PUBLICATION_EMOJIS_ORDER_EXECUTION = gql(`
  mutation createPublicationEmojisOrderExecution(
    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!
  ) {
      createPublicationEmojisOrderExecution(
        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData
      ) {
        id
      }
    }
`);

export const createPublicationEmojisOrderExecution = async (
  variables: MutationCreatePublicationEmojisOrderExecutionArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION_EMOJIS_ORDER_EXECUTION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPublicationEmojisOrderExecution;
    }
  } catch (error) {
    console.error("Error in createPublicationEmojisOrderExecution", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
