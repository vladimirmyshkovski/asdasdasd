import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePublicationViewsOrderArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PUBLICATION_VIEWS_ORDER = gql(`
  mutation createPublicationViewsOrder(
    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput
  !) {
      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {
        id,
        count
      }
    }
`);

export const createPublicationViewsOrder = async (
  variables: MutationCreatePublicationViewsOrderArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION_VIEWS_ORDER,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPublicationViewsOrder;
    }
  } catch (error) {
    console.error("Error in createPublicationViewsOrder", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
