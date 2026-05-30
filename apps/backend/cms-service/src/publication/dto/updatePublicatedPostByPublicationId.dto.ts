import {
  UpdatePublicatedPostByPublicationIdErrorResponse,
  UpdatePublicatedPostByPublicationIdRequest,
  UpdatePublicatedPostByPublicationIdResponse,
  UpdatePublicatedPostByPublicationIdSuccessResponse,
  PublicationServiceErrorCode,
} from '@proto/cms/publication/publication.pb';

export class UpdatePublicatedPostByPublicationIdRequestDto
  implements UpdatePublicatedPostByPublicationIdRequest
{
  publicationId: string;
  newContentId: string;
}

export class UpdatePublicatedPostByPublicationIdSuccessResponseDto
  implements UpdatePublicatedPostByPublicationIdSuccessResponse
{
  postId: string;
}

export class UpdatePublicatedPostByPublicationIdErrorResponseDto
  implements UpdatePublicatedPostByPublicationIdErrorResponse
{
  message: string;
  code: PublicationServiceErrorCode;
}

export class UpdatePublicatedPostByPublicationIdResponseDto
  implements UpdatePublicatedPostByPublicationIdResponse
{
  error?: UpdatePublicatedPostByPublicationIdErrorResponseDto;
  success?: UpdatePublicatedPostByPublicationIdSuccessResponseDto;
}
