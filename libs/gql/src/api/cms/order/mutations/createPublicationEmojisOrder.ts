import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePublicationEmojisOrderArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PUBLICATION_EMOJIS_ORDER = gql(`
  mutation createPublicationEmojisOrder(
    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput
  !) {
      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {
        id,
        count
      }
    }
`);

export const createPublicationEmojisOrder = async (
  variables: MutationCreatePublicationEmojisOrderArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION_EMOJIS_ORDER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPublicationEmojisOrder;
    }
  } catch (error) {
    console.error("Error in createPublication", createPublicationEmojisOrder);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
