import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, IsUUID } from 'class-validator';
import {
  VerifyCodeByIdRequest,
  VerifyCodeByIdSuccessResponse,
} from '@proto/telegram/app.pb';

export class VerifyCodeByIdInputDto implements VerifyCodeByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: '69746' })
  @IsString()
  code: string;

  // Phase 2 (T2.3): extracted from JWT user, not from request body.
  organizationId?: string;
}

export class VerifyCodeByIdRequestDto extends VerifyCodeByIdInputDto {}

export class VerifyCodeByIdOutputDto implements VerifyCodeByIdSuccessResponse {
  @ApiProperty({ example: false })
  @IsBoolean()
  verified: boolean;
}

export class VerifyCodeByIdResponseDto extends VerifyCodeByIdOutputDto {}
