import {
  RestorePublicationByIdErrorResponse,
  RestorePublicationByIdErrorResponse_ErrorCode,
  RestorePublicationByIdRequest,
  RestorePublicationByIdResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

export class RestorePublicationByIdRequestDto
  implements RestorePublicationByIdRequest
{
  id: string;
  readonly isDeleted: boolean = false;
}
