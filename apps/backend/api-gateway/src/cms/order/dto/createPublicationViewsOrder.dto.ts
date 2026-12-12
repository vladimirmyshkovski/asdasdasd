import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import {
  CreatePublicationViewsOrderErrorResponse,
  CreatePublicationViewsOrderRequest,
  CreatePublicationViewsOrderResponse,
  CreatePublicationViewsOrderSuccessResponse,
  PublicationActionOrderServiceErrorCode,
} from '@proto/cms/order/order.pb';

export class CreatePublicationViewsOrderRequestDto implements CreatePublicationViewsOrderRequest {
  @ApiProperty({
    description: 'Publication ID (UUID4) the order is created for',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  publicationId: string;

  @ApiProperty({
    description: 'Number of views to purchase',
    example: 10000,
    format: 'int32',
    type: Number,
    required: true,
  })
  @IsInt()
  @Min(1)
  count: number;

  @ApiProperty({
    description: 'Payment amount ID (UUID4) — populated by the gateway',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  amountId: string;

  @ApiProperty({
    description: 'Order start date (ISO 8601)',
    example: '2026-07-05T10:00:00.000Z',
    format: 'string',
    type: String,
    required: true,
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'Order end date (ISO 8601)',
    example: '2026-07-12T10:00:00.000Z',
    format: 'string',
    type: String,
    required: true,
  })
  @IsDateString()
  endDate: string;

  @ApiProperty({
    description: 'Optional order expire date (ISO 8601)',
    example: '2026-07-12T10:00:00.000Z',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsDateString()
  expireDate?: string;

  @ApiProperty({
    description:
      'Optional client retry key (UUID4); a repeated create returns the existing order',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  idempotencyKey?: string;
}

export class CreatePublicationViewsOrderInputDto extends CreatePublicationViewsOrderRequestDto {}

export class CreatePublicationViewsOrderOutputDto {
  @ApiProperty({
    description: 'Newly created order ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class CreatePublicationViewsOrderSuccessResponseDto
  extends CreatePublicationViewsOrderOutputDto
  implements CreatePublicationViewsOrderSuccessResponse {}

export class CreatePublicationViewsOrderErrorResponseDto implements CreatePublicationViewsOrderErrorResponse {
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

export class CreatePublicationViewsOrderResponseDto implements CreatePublicationViewsOrderResponse {
  success?: CreatePublicationViewsOrderSuccessResponseDto;
  error?: CreatePublicationViewsOrderErrorResponseDto;
}
