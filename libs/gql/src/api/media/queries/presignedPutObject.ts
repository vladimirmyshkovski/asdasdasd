import { GraphQLError } from "graphql";
import { gql } from "../../../__generated__";
import type { QueryPresignedPutObjectArgs } from "../../../__generated__/graphql";
import { client } from "../../client";
import { FetchPolicy } from "@apollo/client/core";

const PRESIGNED_PUT_OBJECT = gql(`
  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {
    presignedPutObject(presignedPutObject: $presignedPutObject) {
      url
    }
  }
`);

export const presignedPutObject = async (
  variables: QueryPresignedPutObjectArgs,
  options: {
    token: string;
    fetchPolicy?: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: PRESIGNED_PUT_OBJECT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    return data.presignedPutObject;
  } catch (error) {
    console.error("Error in presignedPutObject", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};

// await presignedPutObject({ presignedPutObject: { bucketName: '', objectName: '' } }, { token: '' });
