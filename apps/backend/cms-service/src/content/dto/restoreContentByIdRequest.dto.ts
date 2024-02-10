import {
  RestoreContentByIdErrorResponse,
  RestoreContentByIdErrorResponse_ErrorCode,
  RestoreContentByIdRequest,
  RestoreContentByIdResponse,
} from '../content.pb';

export class RestoreContentByIdRequestDto implements RestoreContentByIdRequest {
  id: string;
  readonly isDeleted: boolean = false;
}
