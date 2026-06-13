import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const DELETE_TELEGRAM_CHANNEL_BY_ID = gql(`
  mutation deleteTelegramChannelById($id: ID!) {
    deleteTelegramChannelById(id: $id) {
      id 
    }
  }
`);

export const deleteTelegramChannelById = async (
  variables: { id: string; code: string },
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_TELEGRAM_CHANNEL_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deleteTelegramChannelById;
    }
  } catch (error) {
    console.error("Error in deleteTelegramChannelById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
