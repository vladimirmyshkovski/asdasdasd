import { GraphQLError } from 'graphql';
import { PublicationServiceErrorCode } from '@kvads/proto/dist/target/cms/publication/publication.pb';

export const getPublicationServiceError = (error: {
  message?: string;
  code: PublicationServiceErrorCode;
}): GraphQLError => {
  if (error.code == PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST) {
    return new GraphQLError(error.message || `Publication not found`);
  } else if (error.code == PublicationServiceErrorCode.INVALID_START_DATE) {
    return new GraphQLError(`Invalid start date`);
  } else if (error.code == PublicationServiceErrorCode.INVALID_END_DATE) {
    return new GraphQLError(`Invalid end date`);
  } else if (PublicationServiceErrorCode.POST_DOES_NOT_EXIST) {
    return new GraphQLError(`Post not found`);
  } else if (error.code == PublicationServiceErrorCode.PLAN_DOES_NOT_EXIST) {
    return new GraphQLError(`Plan not found`);
  } else if (error.code == PublicationServiceErrorCode.CHANNEL_DOES_NOT_EXIST) {
    return new GraphQLError(`Channel not found`);
  } else if (
    error.code == PublicationServiceErrorCode.PUBLICATION_IS_ALREADY_PUBLISHED
  ) {
    return new GraphQLError(
      error.message || `Publication is already published`,
    );
  } else if (error.code == PublicationServiceErrorCode.INVALID_ID) {
    return new GraphQLError(error.message || `Invalid id`);
  } else if (error.code === PublicationServiceErrorCode.UNRECOGNIZED) {
    return new GraphQLError(error.message || `Unexpected behavior`);
  } else {
    return new GraphQLError(error.message || `Unexpected behavior`);
  }
  return new GraphQLError(
    `Critical Error. Can't parse error response of 'gRPC' service.`,
  );
};
