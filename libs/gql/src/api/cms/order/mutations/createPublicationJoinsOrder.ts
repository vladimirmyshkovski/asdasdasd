import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePublicationJoinsOrderArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PUBLICATION_JOINS_ORDER = gql(`
  mutation createPublicationJoinsOrder(
    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput
  !) {
      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {
        id,
        count
      }
    }
`);

export const createPublicationJoinsOrder = async (
  variables: MutationCreatePublicationJoinsOrderArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION_JOINS_ORDER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPublicationJoinsOrder;
    }
  } catch (error) {
    console.error("Error in createPublicationJoinsOrder", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
