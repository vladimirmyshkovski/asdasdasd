import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsUUID } from 'class-validator';
import {
  SendCodeByIdRequest,
  SendCodeByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class SendCodeByIdInputDto implements SendCodeByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  /*
  @ApiProperty({ example: 69746 })
  @IsNumber()
  code: string;
*/
}

export class SendCodeByIdRequestDto extends SendCodeByIdInputDto {}

export class SendCodeByIdOutputDto implements SendCodeByIdSuccessResponse {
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

export class SendCodeByIdResponseDto extends SendCodeByIdOutputDto {}
