import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNumber,
  IsPhoneNumber,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  GetTelegramAppsByAccountRequest,
  GetTelegramAppsByAccountSuccessResponse,
} from '../app.pb';

class AppDto {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: '' })
  @IsString()
  name: string;

  @ApiProperty({ example: '' })
  @IsString()
  apiHash: string;

  @ApiProperty({ example: 0 })
  @IsNumber()
  apiId: number;

  @ApiProperty({ example: '' })
  @IsString()
  password: string;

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

export class GetTelegramAppsByAccountInputDto
  implements GetTelegramAppsByAccountRequest
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  account: string;
}

export class GetTelegramAppsByAccountRequestDto extends GetTelegramAppsByAccountInputDto {}

export class GetTelegramAppsByAccountOutputDto
  implements GetTelegramAppsByAccountSuccessResponse
{
  apps: AppDto[];
}

export class GetTelegramAppsByAccountResponseDto extends GetTelegramAppsByAccountOutputDto {}
