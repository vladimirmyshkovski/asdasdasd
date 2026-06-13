import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateContentArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_CONTENT = gql(`
  mutation createContent($createContentData: CreateContentInput!) {
    createContent(createContentData: $createContentData) {
      id,
      versionId,
      raw
    }
  }
`);

export const createContent = async (
  variables: MutationCreateContentArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_CONTENT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createContent;
    }
  } catch (error) {
    console.error("Error in createContent", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
