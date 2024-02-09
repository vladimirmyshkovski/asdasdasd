import {
  DeleteContentByIdErrorResponse,
  DeleteContentByIdErrorResponse_ErrorCode,
  DeleteContentByIdRequest,
  DeleteContentByIdResponse,
} from '../content.pb';

export class DeleteContentByIdRequestDto implements DeleteContentByIdRequest {
  id: string;
  readonly isDeleted: boolean = true;
}
