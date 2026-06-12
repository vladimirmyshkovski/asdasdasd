import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const DEACTIVATE_BY_ID = gql(`
  mutation deactivateById($id: ID!) {
    deactivateById(id: $id) {
      active 
    }
  }
`);

export const deactivateById = async (
  variables: { id: string },
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DEACTIVATE_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deactivateById;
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
