import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePublicationArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PUBLICATION = gql(`
  mutation createPublication($createPublicationData: CreatePublicationInput!) {
    createPublication(createPublicationData: $createPublicationData) {
      id
    }
  }
`);

export const createPublication = async (
  variables: MutationCreatePublicationArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPublication;
    }
  } catch (error) {
    console.error("Error in createPublication", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
