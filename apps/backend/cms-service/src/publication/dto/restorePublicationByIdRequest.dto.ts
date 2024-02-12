import {
  RestorePublicationByIdErrorResponse,
  RestorePublicationByIdErrorResponse_ErrorCode,
  RestorePublicationByIdRequest,
  RestorePublicationByIdResponse,
} from '../publication.pb';

export class RestorePublicationByIdRequestDto
  implements RestorePublicationByIdRequest
{
  id: string;
  readonly isDeleted: boolean = false;
}
