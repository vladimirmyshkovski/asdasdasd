import {
  DeleteContentByIdErrorResponse,
  DeleteContentByIdErrorResponse_ErrorCode,
  DeleteContentByIdRequest,
  DeleteContentByIdResponse,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { IsUUID } from 'class-validator';

export class DeleteContentByIdRequestDto implements DeleteContentByIdRequest {
  id: string;
  readonly isDeleted: boolean = true;
}

export class DeleteContentByIdSuccessResponseDto
  implements DeleteContentByIdSuccessResponseDto
{
  @IsUUID()
  id: string;
}

export class DeleteContentByIdErrorResponseDto
  implements DeleteContentByIdErrorResponse
{
  code: DeleteContentByIdErrorResponse_ErrorCode;
  message: string;
}

export class DeleteContentByIdResponseDto implements DeleteContentByIdResponse {
  success?: DeleteContentByIdSuccessResponseDto;
  error?: DeleteContentByIdErrorResponseDto;
}
