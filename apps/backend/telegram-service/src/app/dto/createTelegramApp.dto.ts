import { IsString, IsUUID } from 'class-validator';
import type {
  CreateTelegramAppArgs,
  CreateTelegramAppReturns,
} from '../../../edgeql/queries';
import type {
  CreateTelegramAppRequest,
  CreateTelegramAppResponse,
  CreateTelegramAppErrorResponse,
  CreateTelegramAppSuccessResponse,
  CreateTelegramAppErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class CreateTelegramAppInputDto implements CreateTelegramAppArgs {
  @IsUUID()
  account: string;

  @IsString()
  phone: string;

  @IsString()
  name: string;

  @IsString()
  apiId: string;

  @IsString()
  apiHash: string;

  @IsString()
  password: string;

  @IsString()
  sessionString: string;

  @IsString()
  phoneCodeHash: string;
}

export class CreateTelegramAppOutputDto implements CreateTelegramAppReturns {
  @IsUUID()
  id: string;
}

export class CreateTelegramAppRequestDto implements CreateTelegramAppRequest {
  @IsUUID()
  account: string;

  @IsString()
  phone: string;

  @IsString()
  name: string;

  @IsString()
  apiId: string;

  @IsString()
  apiHash: string;

  @IsString()
  password: string;
}

export class CreateTelegramAppErrorResponseDto
  implements CreateTelegramAppErrorResponse
{
  code: CreateTelegramAppErrorResponse_ErrorCode;
  message: string;
}

export class CreateTelegramAppSuccessResponseDto
  implements CreateTelegramAppSuccessResponse
{
  id: string;
}

export class CreateTelegramAppResponseDto implements CreateTelegramAppResponse {
  error?: CreateTelegramAppErrorResponseDto;
  success?: CreateTelegramAppSuccessResponseDto;
}
