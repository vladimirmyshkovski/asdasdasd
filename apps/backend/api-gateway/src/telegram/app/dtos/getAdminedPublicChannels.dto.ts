import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  GetAdminedPublicChannelByIdSuccessResponse,
  GetAdminedPublicChannelsByIdPhoto,
  GetAdminedPublicChannelsByIdRequest,
  GetAdminedPublicChannelsByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';

class PhotoDto implements GetAdminedPublicChannelsByIdPhoto {
  @ApiProperty({ example: '' })
  id: string;

  @ApiProperty({ example: '' })
  buffer: string;
}

class ChannelDto implements GetAdminedPublicChannelByIdSuccessResponse {
  @ApiProperty({ example: '' })
  title: string;

  @ApiProperty({ example: '' })
  username: string;

  @ApiProperty({ example: true })
  creator: boolean;

  @ApiProperty({ example: '' })
  photo: PhotoDto | undefined;

  @ApiProperty({ example: '' })
  date: string;

  @ApiProperty({ example: 0 })
  participantsCount: number;

  @ApiProperty({ example: '' })
  channelId: string;

  @ApiProperty({ example: '' })
  accessHash: string;
}

export class GetAdminedPublicChannelsByIdInputDto
  implements GetAdminedPublicChannelsByIdRequest
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;
}

export class GetAdminedPublicChannelsByIdRequestDto extends GetAdminedPublicChannelsByIdInputDto {}

export class GetAdminedPublicChannelsByIdOutputDto
  implements GetAdminedPublicChannelsByIdSuccessResponse
{
  channels: ChannelDto[];
}

export class GetAdminedPublicChannelsByIdResponseDto extends GetAdminedPublicChannelsByIdOutputDto {}
