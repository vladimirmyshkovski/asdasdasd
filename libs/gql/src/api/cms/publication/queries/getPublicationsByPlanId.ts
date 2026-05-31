import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetPublicationsByPlanIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATIONS_BY_PLAN_ID = gql(`
  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {
    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {
      id,
      content {
        id
      },
      postId,
      plan {
        id,
        name,
        startDate,
        endDate
      },
      channel {
        id,
        username
      },
      status,
      startDate,
      endDate
    }
  }
`);

export const getPublicationsByPlanId = async (
  variables: QueryGetPublicationsByPlanIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PUBLICATIONS_BY_PLAN_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (error) {
      console.error("Error in getPublicationsByPlan", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getPublicationsByPlanId;
    }
  } catch (error) {
    console.error("Error in getPublicationsByPlan", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
