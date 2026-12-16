import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationUpdateTelegramAppArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_TELEGRAM_APP = gql(`
  mutation updateTelegramApp($updateTelegramAppData: UpdateTelegramAppInput!) {
    updateTelegramApp(updateTelegramAppData: $updateTelegramAppData) {
      id,
      phone,
      apiId,
      apiHash,
      active
    }
  }
`);

export const updateTelegramApp = async (
  variables: MutationUpdateTelegramAppArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_TELEGRAM_APP,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updateTelegramApp;
    }
  } catch (error) {
    console.error("Error in updateTelegramApp", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
