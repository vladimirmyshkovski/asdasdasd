import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, IsUUID, MaxLength } from 'class-validator';

export class UpdateTelegramChannelDto {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  appId: string;

  @ApiProperty({ example: 'my_channel' })
  @IsString()
  @MaxLength(32)
  username: string;

  @ApiProperty({ example: '{}' })
  @IsString()
  raw: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  selected: boolean;

  @ApiProperty({ example: '1234567890' })
  @IsString()
  channelId: string;

  @ApiProperty({ example: '9876543210' })
  @IsString()
  accessHash: string;
}
