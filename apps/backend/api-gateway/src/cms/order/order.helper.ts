import { GraphQLError } from 'graphql';
import { PublicationActionOrderServiceErrorCode } from '@proto/cms/order/order.pb';

export const getOrderServiceError = (error: {
  message?: string;
  code: PublicationActionOrderServiceErrorCode | number;
}): GraphQLError => {
  if (
    error.code ===
    PublicationActionOrderServiceErrorCode.PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST
  ) {
    return new GraphQLError(
      error.message || 'Publication emojis order does not exist',
    );
  }
  if (error.code === PublicationActionOrderServiceErrorCode.UNRECOGNIZED) {
    return new GraphQLError(error.message || 'Unexpected behavior');
  }
  return new GraphQLError(
    error.message || 'Critical Error. Cannot parse order gRPC error.',
  );
};
