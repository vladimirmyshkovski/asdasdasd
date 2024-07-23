import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsPhoneNumber, IsString, IsUUID } from 'class-validator';
import {
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class GetTelegramAppByIdInputDto implements GetTelegramAppByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;
}

export class GetTelegramAppByIdRequestDto implements GetTelegramAppByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;
}

export class GetTelegramAppByIdOutputDto
  implements GetTelegramAppByIdSuccessResponse
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  // @ApiProperty({ example: '' })
  // @IsString()
  // name: string;

  @ApiProperty({ example: '' })
  @IsString()
  apiHash: string;

  @ApiProperty({ example: '0' })
  @IsString()
  apiId: string;

  @ApiProperty({ example: '' })
  @IsString()
  password?: string;

  @ApiProperty({ example: '' })
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  account: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  active: boolean;
}

export class GetTelegramAppByIdResponseDto extends GetTelegramAppByIdOutputDto {}
