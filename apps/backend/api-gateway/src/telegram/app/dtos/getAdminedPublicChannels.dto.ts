import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  GetAdminedPublicChannelsByAppIdSuccessResponse,
  GetAdminedPublicChannelsByAppIdRequest,
  GetAdminedPublicChannelsByAppIdPhoto,
  GetAdminedPublicChannelByAppIdSuccessResponse,
  GetAdminedPublicChannelsByAppIdErrorResponse,
  GetAdminedPublicChannelsByAppIdResponse,
} from '../app.pb';

class PhotoDto implements GetAdminedPublicChannelsByAppIdPhoto {
  @ApiProperty({ example: '' })
  id: string;
  @ApiProperty({ example: '' })
  buffer: string;
}

class ChannelDto implements GetAdminedPublicChannelByAppIdSuccessResponse {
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
}

export class GetAdminedPublicChannelsByAppIdInputDto
  implements GetAdminedPublicChannelsByAppIdRequest
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;
}

export class GetAdminedPublicChannelsByAppIdRequestDto extends GetAdminedPublicChannelsByAppIdInputDto {}

export class GetAdminedPublicChannelsByAppIdOutputDto
  implements GetAdminedPublicChannelsByAppIdSuccessResponse
{
  channels: ChannelDto[];
}

export class GetAdminedPublicChannelsByAppIdResponseDto extends GetAdminedPublicChannelsByAppIdOutputDto {}
