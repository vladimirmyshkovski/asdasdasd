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
  CreatePublicationEmojisOrderErrorResponse,
  CreatePublicationEmojisOrderRequest,
  CreatePublicationEmojisOrderResponse,
  CreatePublicationEmojisOrderSuccessResponse,
  PublicationActionOrderServiceErrorCode,
} from '@proto/cms/order/order.pb';

export class PublicationEmojiDto {
  @ApiProperty({
    description: 'Emoji character',
    example: '🔥',
    format: 'string',
    type: String,
    required: true,
  })
  @IsString()
  emoji: string;
}

export class CreatePublicationEmojisOrderRequestDto implements CreatePublicationEmojisOrderRequest {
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
    description: 'Number of emoji reactions to purchase',
    example: 500,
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
    description: 'Emoji metadata (character, etc.)',
    type: PublicationEmojiDto,
    required: true,
  })
  emoji: PublicationEmojiDto;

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

  @ApiProperty({
    description:
      'Payment amount value (gateway-injected, used to create payment amount via PaymentService)',
    example: 2500,
    format: 'int32',
    type: Number,
    required: true,
  })
  @IsInt()
  @Min(1)
  paymentAmountValue: number;

  @ApiProperty({
    description:
      'Payment currency ID (UUID4, gateway-injected, used to create payment amount via PaymentService)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  paymentCurrencyId: string;
}

export class CreatePublicationEmojisOrderInputDto extends CreatePublicationEmojisOrderRequestDto {}

export class CreatePublicationEmojisOrderOutputDto {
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

export class CreatePublicationEmojisOrderSuccessResponseDto
  extends CreatePublicationEmojisOrderOutputDto
  implements CreatePublicationEmojisOrderSuccessResponse {}

export class CreatePublicationEmojisOrderErrorResponseDto implements CreatePublicationEmojisOrderErrorResponse {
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

export class CreatePublicationEmojisOrderResponseDto implements CreatePublicationEmojisOrderResponse {
  success?: CreatePublicationEmojisOrderSuccessResponseDto;
  error?: CreatePublicationEmojisOrderErrorResponseDto;
}
