import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePlanArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PLAN = gql(`
  mutation createPlan($createPlanData: CreatePlanInput!) {
    createPlan(createPlanData: $createPlanData) {
      id,
      name,
      channel { id },
      startDate,
      endDate
    }
  }
`);

export const createPlan = async (
  variables: MutationCreatePlanArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PLAN,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPlan;
    }
  } catch (error) {
    console.error("Error in createPlan", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
