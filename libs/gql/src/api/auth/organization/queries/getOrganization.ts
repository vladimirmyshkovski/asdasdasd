import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetOrganizationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const GET_ORGANIZATION = gql(`
  query getOrganization($id: ID!) {
    getOrganization(id: $id) {
      id,
      name,
      description,
      createdAt
    }
  }
`);

export const getOrganization = async (
  variables: QueryGetOrganizationArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_ORGANIZATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (error) {
      console.error("Error in getOrganization", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getOrganization;
    }
  } catch (error) {
    console.error("Error in getOrganization", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
