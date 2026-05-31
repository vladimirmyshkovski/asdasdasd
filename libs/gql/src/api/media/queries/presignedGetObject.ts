import { GraphQLError } from "graphql";
import { gql } from "../../../__generated__";
import type { QueryPresignedGetObjectArgs } from "../../../__generated__/graphql";
import { client } from "../../client";
import { FetchPolicy } from "@apollo/client/core";

const PRESIGNED_GET_OBJECT = gql(`
  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {
    presignedGetObject(presignedGetObject: $presignedGetObject) {
      url
    }
  }
`);

export const presignedGetObject = async (
  variables: QueryPresignedGetObjectArgs,
  options: {
    token: string;
    fetchPolicy: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: PRESIGNED_GET_OBJECT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    return data.presignedGetObject;
  } catch (error) {
    console.error("Error in presignedGetObject", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};

// await presignedGetObject({ presignedGetObject: { bucketName: '', objectName: '' } }, { token: '' });
