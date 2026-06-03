import { ContentServiceErrorCode } from '@kvads/proto/dist/target/cms/content/content.pb';

export const handleContentServiceError = (error: {
  message?: string;
  code: ContentServiceErrorCode;
}): { error: { message: string; code: ContentServiceErrorCode } } => {
  if (error.code === ContentServiceErrorCode.INVALID_ID) {
    return {
      error: {
        code: ContentServiceErrorCode.INVALID_ID,
        message: 'Invalid id',
      },
    };
  } else if (error.code === ContentServiceErrorCode.INVALID_RAW) {
    return {
      error: {
        code: ContentServiceErrorCode.INVALID_RAW,
        message: 'Invalid raw',
      },
    };
  } else if (error.code === ContentServiceErrorCode.DOES_NOT_EXIST) {
    return {
      error: {
        code: ContentServiceErrorCode.DOES_NOT_EXIST,
        message: 'Does not exist',
      },
    };
  } else if (error.code === ContentServiceErrorCode.IS_NOT_DELETED) {
    return {
      error: {
        code: ContentServiceErrorCode.IS_NOT_DELETED,
        message: 'Is not deleted',
      },
    };
  } else
    return {
      error: {
        code: ContentServiceErrorCode.UNRECOGNIZED,
        message: error.message || 'Unknown error',
      },
    };
};
