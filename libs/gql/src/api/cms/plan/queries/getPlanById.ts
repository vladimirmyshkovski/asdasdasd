import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetPlanByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PLAN_BY_ID = gql(`
  query getPlanById($id: ID!) {
    getPlanById(id: $id) {
      id,
      name,
      startDate,
      endDate,
      totalPublicationsCount,
      archivedPublicationsCount,
      createdPublicationsCount,
      plannedPublicationsCount,
      publishedPublicationsCount,
      channel {
        id
        app {
          id
        }
      }
    }
  }
`);

export const getPlanById = async (
  variables: QueryGetPlanByIdArgs,
  options: {
    token: string;
    fetchPolicy?: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PLAN_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (error) {
      console.error("Error in getPlanById", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getPlanById;
    }
  } catch (error) {
    console.error("Error in getPlanById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
