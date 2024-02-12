import {
  DeletePublicationByIdErrorResponse,
  DeletePublicationByIdErrorResponse_ErrorCode,
  DeletePublicationByIdRequest,
  DeletePublicationByIdResponse,
} from '../publication.pb';

export class DeletePublicationByIdRequestDto
  implements DeletePublicationByIdRequest
{
  id: string;
  readonly isDeleted: boolean = true;
}
