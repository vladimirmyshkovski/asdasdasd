import { GraphQLError } from 'graphql';
import { ContentServiceErrorCode } from '@proto/cms/content/content.pb';

export const getContentServiceError = (error: {
  message?: string;
  code: ContentServiceErrorCode | number;
}): GraphQLError => {
  if (error.code === ContentServiceErrorCode.INVALID_ID) {
    return new GraphQLError(error.message || 'Invalid content id');
  }
  if (error.code === ContentServiceErrorCode.INVALID_RAW) {
    return new GraphQLError(error.message || 'Invalid content payload');
  }
  if (error.code === ContentServiceErrorCode.CONFLICT) {
    return new GraphQLError(
      error.message ||
        'Content version conflict: payload does not match the current version',
    );
  }
  if (error.code === ContentServiceErrorCode.UNRECOGNIZED) {
    return new GraphQLError(error.message || 'Unexpected behavior');
  }
  return new GraphQLError(
    error.message || 'Critical Error. Cannot parse content gRPC error.',
  );
};
