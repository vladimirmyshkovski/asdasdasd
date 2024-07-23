import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsPhoneNumber, IsString, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';
import {
  GetTelegramAppsByAccountRequest,
  GetTelegramAppsByAccountSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class AppDto {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  // @ApiProperty({ example: '' })
  // @IsString()
  // name: string;

  @ApiProperty({ example: '' })
  @Transform(({ value }) => {
    return value.toString();
  })
  @IsString()
  apiHash: string;

  // @ApiProperty({ example: '0' })
  // @IsString()
  // apiId: string;
  @ApiProperty({ example: 0 })
  @IsString()
  apiId: string;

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

export class GetTelegramAppsByAccountRequestDto
  implements GetTelegramAppsByAccountRequest
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  account: string;
}

export class GetTelegramAppsByAccountOutputDto
  implements GetTelegramAppsByAccountSuccessResponse
{
  apps: AppDto[];
}

export class GetTelegramAppsByAccountResponseDto extends GetTelegramAppsByAccountOutputDto {}
