import {
  DeletePublicationByIdErrorResponse,
  DeletePublicationByIdErrorResponse_ErrorCode,
  DeletePublicationByIdRequest,
  DeletePublicationByIdResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

export class DeletePublicationByIdRequestDto
  implements DeletePublicationByIdRequest
{
  id: string;
  readonly isDeleted: boolean = true;
}
