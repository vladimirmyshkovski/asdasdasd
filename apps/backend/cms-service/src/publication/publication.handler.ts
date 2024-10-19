import { PublicationServiceErrorCode } from 'libs/proto/dist/target/cms/publication/publication.pb';

export const handlePublicationServiceError = (error: {
  message?: string;
  code: PublicationServiceErrorCode;
}): { error: { message: string; code: PublicationServiceErrorCode } } => {
  if (error.code === PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST)
    return {
      error: {
        code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
        message: 'Publication does not exist',
      },
    };
  else if (error.code === PublicationServiceErrorCode.INVALID_ID)
    return {
      error: {
        code: PublicationServiceErrorCode.INVALID_ID,
        message: 'Invalid id',
      },
    };
  else if (error.code === PublicationServiceErrorCode.IS_NOT_DELETED)
    return {
      error: {
        code: PublicationServiceErrorCode.IS_NOT_DELETED,
        message: 'Publication is not deleted',
      },
    };
  else if (error.code === PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST)
    return {
      error: {
        code: PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST,
        message: 'Content does not exist',
      },
    };
  else if (
    error.code === PublicationServiceErrorCode.PUBLICATION_IS_ALREADY_PUBLISHED
  ) {
    return {
      error: {
        code: PublicationServiceErrorCode.PUBLICATION_IS_ALREADY_PUBLISHED,
        message: 'Publication is already published',
      },
    };
  } else
    return {
      error: {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: error.message || 'Unknown erroror',
      },
    };
};
