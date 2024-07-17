import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsUUID, IsString } from 'class-validator';
import {
  VerifyCodeByIdRequest,
  VerifyCodeByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class VerifyCodeByIdInputDto implements VerifyCodeByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: '69746' })
  @IsString()
  code: string;
}

export class VerifyCodeByIdRequestDto extends VerifyCodeByIdInputDto {}

export class VerifyCodeByIdOutputDto implements VerifyCodeByIdSuccessResponse {
  @ApiProperty({ example: false })
  @IsBoolean()
  verified: boolean;
}

export class VerifyCodeByIdResponseDto extends VerifyCodeByIdOutputDto {}
