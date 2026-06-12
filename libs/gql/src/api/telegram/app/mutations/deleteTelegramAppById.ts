import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const DELETE_TELEGRAM_APP_BY_ID = gql(`
  mutation deleteTelegramAppById($id: ID!) {
    deleteTelegramAppById(id: $id) {
      id 
    }
  }
`);

export const deleteTelegramAppById = async (
  variables: { id: string; code: string },
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_TELEGRAM_APP_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deleteTelegramAppById;
    }
  } catch (error) {
    console.error("Error in deleteTelegramAppById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
