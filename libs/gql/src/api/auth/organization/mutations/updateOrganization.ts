import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationUpdateOrganizationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_ORGANIZATION = gql(`
  mutation updateOrganization($updateOrganizationData: UpdateOrganizationInput!) {
    updateOrganization(updateOrganizationData: $updateOrganizationData) {
      id,
      name,
      description,
      createdAt
    }
  }
`);

export const updateOrganization = async (
  variables: MutationUpdateOrganizationArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_ORGANIZATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updateOrganization;
    }
  } catch (error) {
    console.error("Error in updateOrganization", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
