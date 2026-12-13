import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const SEND_CODE_BY_ID = gql(`
  mutation sendCodeById($id: String!) {
    sendCodeById(id: $id) {
      sent
    }
  }
`);

export const sendCodeByAppId = async (
  variables: { id: string },
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: SEND_CODE_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.sendCodeById;
    }
  } catch (error) {
    console.error("Error in sendCodeByAppId", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
