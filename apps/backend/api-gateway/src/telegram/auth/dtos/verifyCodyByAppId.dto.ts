import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, IsUUID } from 'class-validator';
import {
  VerifyCodeByAppIdRequest,
  VerifyCodeByAppIdSuccessResponse,
} from '@proto/telegram/auth.pb';

export class VerifyCodeByAppIdInputDto implements VerifyCodeByAppIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: '69746' })
  @IsString()
  code: string;

  // Phase 2 (T2.3): extracted from JWT user.
  organizationId?: string;
}

export class VerifyCodeByAppIdRequestDto extends VerifyCodeByAppIdInputDto {}

export class VerifyCodeByAppIdOutputDto implements VerifyCodeByAppIdSuccessResponse {
  @ApiProperty({ example: false })
  @IsBoolean()
  verified: boolean;
}

export class VerifyCodeByAppIdResponseDto extends VerifyCodeByAppIdOutputDto {}
