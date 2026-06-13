import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationUpdatePlanByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_PLAN_BY_ID = gql(`
  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {
    updatePlanById(updatePlanData: $updatePlanData) {
      id,
      name,
      channel { id },
      startDate,
      endDate
    }
  }
`);

export const updatePlanById = async (
  variables: MutationUpdatePlanByIdArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_PLAN_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updatePlanById;
    }
  } catch (error) {
    console.error("Error in updatePlanById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
