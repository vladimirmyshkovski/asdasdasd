import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsNumber, IsOptional } from 'class-validator';
import {
  GetPublicationByIdErrorResponse,
  PublicationServiceErrorCode,
  GetPublicationByIdRequest,
  GetPublicationByIdResponse,
  GetPublicationByIdSuccessResponse,
  PublicationActionOrder
} from '../publication.pb';
import { PublicationActionOrderModel } from '../model';

class PlanDto {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Plan ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  @IsUUID()
  id: string;
}

class PostDto {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Post ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  @IsUUID()
  id: string;
}

class ContentDto {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Content ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  @IsUUID()
  id: string;
}

export class GetPublicationByIdInputDto {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Publication ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  @IsUUID()
  id: string;
}

export class GetPublicationByIdRequestDto
  extends GetPublicationByIdInputDto
  implements GetPublicationByIdRequest {}

export class GetPublicationByIdOutputDto {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Publication ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  @IsUUID()
  id: string;

  plan: PlanDto;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Post ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  @IsOptional()
  @IsUUID()
  postId: string | null;

  @IsOptional()
  @IsUUID()
  channelId: string | null;

  content?: ContentDto | null;

  startDate: string;

  endDate: string;

  status: 'Archived' | 'Created' | 'Planed' | 'Published' | string;

  orders: PublicationActionOrder[];
}

export class GetPublicationByIdSuccessResponseDto implements GetPublicationByIdSuccessResponse {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Pubkication ID (UUID4)',
    format: 'string',
    type: String,
    required: true
  })
  id: string;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Post ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  plan: PlanDto | undefined;

  content?: ContentDto | undefined;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Channel ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  channelId?: string | undefined;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Post ID (UUID4)',
    format: 'string',
    type: String,
    required: false
  })
  @IsOptional()
  @IsUUID()
  postId?: string | undefined;

  startDate: string;

  endDate: string;

  status: 'Archived' | 'Created' | 'Planed' | 'Published' | string;

  orders: PublicationActionOrder[];
}

export class GetPublicationByIdErrorResponseDto implements GetPublicationByIdErrorResponse {
  @IsNumber()
  code: PublicationServiceErrorCode;

  @IsString()
  message: string;
}

export class GetPublicationByIdResponseDto implements GetPublicationByIdResponse {
  success?: GetPublicationByIdSuccessResponseDto;
  error?: GetPublicationByIdErrorResponseDto;
}
