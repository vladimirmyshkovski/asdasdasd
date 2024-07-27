import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsUUID } from 'class-validator';
import {
  UpdateTelegramAppByIdRequest,
  UpdateTelegramAppByIdResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class DeactivateByIdInputDto implements UpdateTelegramAppByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;
}

export class DeactivateByIdRequestDto extends DeactivateByIdInputDto {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  active: false;
}

export class DeactivateByIdOutputDto implements UpdateTelegramAppByIdResponse {}

export class DeactivateByIdResponseDto extends DeactivateByIdOutputDto {}
