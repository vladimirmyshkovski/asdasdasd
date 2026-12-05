import { Transform } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

/**
 * NowPayments IPN payload (https://nowpayments.io/doc/).
 *
 * `forbidNonWhitelisted: true` is global, so every field NowPayments may
 * send is declared here — including fields we do not consume yet. Unknown
 * fields will be rejected with 400 rather than silently stripped.
 */
export class NowPaymentsWebhookDto {
  @IsOptional()
  @Transform(({ value }) => (value == null ? undefined : String(value)))
  @IsString()
  invoice_id?: string;

  @IsString()
  @MaxLength(32)
  payment_status: string;

  @IsOptional()
  @Transform(({ value }) => (value == null ? undefined : String(value)))
  @IsString()
  payment_id?: string;

  @IsOptional()
  @Transform(({ value }) => (value == null ? undefined : String(value)))
  @IsString()
  parent_payment_id?: string;

  @IsOptional()
  @IsString()
  pay_address?: string;

  @IsOptional()
  @IsString()
  payin_extra_id?: string;

  @IsOptional()
  @IsNumber()
  price_amount?: number;

  @IsOptional()
  @IsString()
  price_currency?: string;

  @IsOptional()
  @IsNumber()
  pay_amount?: number;

  @IsOptional()
  @IsNumber()
  actually_paid?: number;

  @IsOptional()
  @IsNumber()
  actually_paid_at_fiat?: number;

  @IsOptional()
  @IsString()
  pay_currency?: string;

  @IsOptional()
  @IsString()
  order_id?: string;

  @IsOptional()
  @IsString()
  order_description?: string;

  @IsOptional()
  @Transform(({ value }) => (value == null ? undefined : String(value)))
  @IsString()
  purchase_id?: string;

  @IsOptional()
  @IsNumber()
  outcome_amount?: number;

  @IsOptional()
  @IsString()
  outcome_currency?: string;

  @IsOptional()
  @IsArray()
  payment_extra_ids?: unknown[];

  @IsOptional()
  @IsObject()
  fee?: Record<string, unknown>;
}
