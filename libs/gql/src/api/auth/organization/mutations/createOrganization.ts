import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateOrganizationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_ORGANIZATION = gql(`
  mutation createOrganization($createOrganizationData: CreateOrganizationInput!) {
    createOrganization(createOrganizationData: $createOrganizationData) {
      id,
      name,
      description,
      createdAt
    }
  }
`);

export const createOrganization = async (
  variables: MutationCreateOrganizationArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_ORGANIZATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createOrganization;
    }
  } catch (error) {
    console.error("Error in createOrganization", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
