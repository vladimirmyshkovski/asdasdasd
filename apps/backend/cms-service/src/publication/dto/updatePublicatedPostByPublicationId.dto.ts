import {
  UpdatePublicatedPostByPublicationIdErrorResponse,
  UpdatePublicatedPostByPublicationIdRequest,
  UpdatePublicatedPostByPublicationIdResponse,
  UpdatePublicatedPostByPublicationIdSuccessResponse,
  PublicationServiceErrorCode,
} from '@kvads/proto/target/cms/publication/publication.pb';

export class UpdatePublicatedPostByPublicationIdRequestDto implements UpdatePublicatedPostByPublicationIdRequest {
  organizationId?: string;

  publicationId: string;
  newContentId: string;
}

export class UpdatePublicatedPostByPublicationIdSuccessResponseDto implements UpdatePublicatedPostByPublicationIdSuccessResponse {
  postId: string;
}

export class UpdatePublicatedPostByPublicationIdErrorResponseDto implements UpdatePublicatedPostByPublicationIdErrorResponse {
  message: string;
  code: PublicationServiceErrorCode;
}

export class UpdatePublicatedPostByPublicationIdResponseDto implements UpdatePublicatedPostByPublicationIdResponse {
  error?: UpdatePublicatedPostByPublicationIdErrorResponseDto;
  success?: UpdatePublicatedPostByPublicationIdSuccessResponseDto;
}
