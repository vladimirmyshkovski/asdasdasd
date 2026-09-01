import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsUUID } from 'class-validator';
import {
  SendCodeByAppIdRequest,
  SendCodeByAppIdSuccessResponse,
} from '@proto/telegram/auth.pb';

export class SendCodeByAppIdInputDto implements SendCodeByAppIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  // Phase 2 (T2.3): extracted from JWT user.
  organizationId?: string;

  /*
  @ApiProperty({ example: 69746 })
  @IsNumber()
  code: string;
*/
}

export class SendCodeByAppIdRequestDto extends SendCodeByAppIdInputDto {}

export class SendCodeByAppIdOutputDto implements SendCodeByAppIdSuccessResponse {
  @ApiProperty({ example: '' })
  @IsBoolean()
  phoneCodeHash: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  isCodeViaApp: boolean;

  @ApiProperty({ example: false })
  @IsBoolean()
  sent: boolean;
}

export class SendCodeByAppIdResponseDto extends SendCodeByAppIdOutputDto {}
