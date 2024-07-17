import { ApiProperty } from '@nestjs/swagger';
import { IsPhoneNumber, IsString, IsUUID } from 'class-validator';
import {
  CreateTelegramAppRequest,
  CreateTelegramAppSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class CreateTelegramAppInputDto implements CreateTelegramAppRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  account: string;

  @ApiProperty({ example: 'Admin Channel' })
  @IsString()
  name: string;

  @ApiProperty({ example: '+995599130125' })
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({ example: '8b5aa7b901c8ed3f23c0f1025d77dcf5' })
  @IsString()
  apiHash: string;

  @ApiProperty({ example: '24977168' })
  @IsString()
  apiId: string;

  @ApiProperty({ example: '' })
  @IsString()
  password: string;
}

export class CreateTelegramAppRequestDto extends CreateTelegramAppInputDto {}

export class CreateTelegramAppOutputDto
  implements CreateTelegramAppSuccessResponse
{
  id: string;
}

export class CreateTelegramAppResponseDto extends CreateTelegramAppOutputDto {}
