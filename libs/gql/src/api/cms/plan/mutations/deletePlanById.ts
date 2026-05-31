import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const DELETE_PLAN_BY_ID = gql(`
  mutation deletePlanById($id: ID!) {
    deletePlanById(id: $id) {
      id
    }
  }
`);

export const deletePlanById = async (
  variables: { id: string },
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_PLAN_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deletePlanById;
    }
  } catch (error) {
    console.error("Error in deletePlanById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
