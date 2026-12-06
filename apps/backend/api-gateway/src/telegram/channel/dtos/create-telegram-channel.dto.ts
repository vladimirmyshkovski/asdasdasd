import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength } from 'class-validator';
import type { CreateTelegramChannelRequest } from '@proto/telegram/channel.pb';

export class CreateTelegramChannelDto implements CreateTelegramChannelRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  appId: string;

  @ApiProperty({ example: 'my_channel' })
  @IsString()
  @MaxLength(32)
  username: string;

  @ApiProperty({ example: 'My channel' })
  @IsString()
  @MaxLength(128)
  title: string;

  @ApiProperty({ example: 'Channel description' })
  @IsString()
  @MaxLength(255)
  about: string;
}
