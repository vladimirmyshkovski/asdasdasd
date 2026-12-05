import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  GetAdminedPublicChannelByIdSuccessResponse,
  GetAdminedPublicChannelsByIdRequest,
  GetAdminedPublicChannelsByIdSuccessResponse,
} from '@proto/telegram/channel.pb';

class ChannelDto implements GetAdminedPublicChannelByIdSuccessResponse {
  @ApiProperty({ example: '' })
  title: string;

  @ApiProperty({ example: '' })
  username: string;

  @ApiProperty({ example: true })
  creator: boolean;

  @ApiProperty({ example: '' })
  photo?: string | undefined;

  @ApiProperty({ example: '' })
  date: string;

  @ApiProperty({ example: 0 })
  participantsCount: number;

  @ApiProperty({ example: '' })
  channelId: string;

  @ApiProperty({ example: '' })
  accessHash: string;
}

export class GetAdminedPublicChannelsByIdInputDto implements GetAdminedPublicChannelsByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  organizationId: string;
}

export class GetAdminedPublicChannelsByIdRequestDto extends GetAdminedPublicChannelsByIdInputDto {}

export class GetAdminedPublicChannelsByIdOutputDto implements GetAdminedPublicChannelsByIdSuccessResponse {
  channels: ChannelDto[];
}

export class GetAdminedPublicChannelsByIdResponseDto extends GetAdminedPublicChannelsByIdOutputDto {}
