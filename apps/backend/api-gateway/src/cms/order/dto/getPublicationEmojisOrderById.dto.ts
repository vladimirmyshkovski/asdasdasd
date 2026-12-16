import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import {
  GetPublicationEmojisOrderByIdErrorResponse,
  GetPublicationEmojisOrderByIdRequest,
  GetPublicationEmojisOrderByIdResponse,
  GetPublicationEmojisOrderByIdSuccessResponse,
  PublicationActionOrderServiceErrorCode,
} from '@proto/cms/order/order.pb';

export class GetPublicationEmojisOrderByIdRequestDto implements GetPublicationEmojisOrderByIdRequest {
  @ApiProperty({
    description: 'Order ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class GetPublicationEmojisOrderByIdOutputDto {
  @ApiProperty({
    description: 'Order ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description: 'Number of emoji reactions purchased',
    example: 500,
    format: 'int32',
    type: Number,
    required: true,
  })
  @IsInt()
  @Min(1)
  count: number;

  @ApiProperty({
    description: 'Payment amount ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  amountId: string;

  @ApiProperty({
    description: 'Publication ID (UUID4) the order is for',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  publicationId: string;

  @ApiProperty({
    description: 'Order start date (ISO 8601)',
    example: '2026-07-05T10:00:00.000Z',
    format: 'string',
    type: String,
    required: true,
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    description: 'Order end date (ISO 8601)',
    example: '2026-07-12T10:00:00.000Z',
    format: 'string',
    type: String,
    required: true,
  })
  @IsString()
  endDate: string;

  @ApiProperty({
    description: 'Optional order expire date (ISO 8601)',
    example: '2026-07-12T10:00:00.000Z',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  expireDate?: string;

  @ApiProperty({
    description: 'Order status',
    example: 'Created',
    format: 'string',
    type: String,
    required: true,
  })
  @IsString()
  status: string;
}

export class GetPublicationEmojisOrderByIdSuccessResponseDto
  extends GetPublicationEmojisOrderByIdOutputDto
  implements GetPublicationEmojisOrderByIdSuccessResponse {}

export class GetPublicationEmojisOrderByIdErrorResponseDto implements GetPublicationEmojisOrderByIdErrorResponse {
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: PublicationActionOrderServiceErrorCode,
    example:
      PublicationActionOrderServiceErrorCode.PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST,
    required: true,
  })
  code: PublicationActionOrderServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Order does not exist',
    required: true,
  })
  message: string;
}

export class GetPublicationEmojisOrderByIdResponseDto implements GetPublicationEmojisOrderByIdResponse {
  success?: GetPublicationEmojisOrderByIdSuccessResponseDto;
  error?: GetPublicationEmojisOrderByIdErrorResponseDto;
}
