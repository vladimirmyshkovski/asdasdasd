import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsPhoneNumber, IsString, IsUUID } from 'class-validator';
import {
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdSuccessResponse,
} from '@proto/telegram/app.pb';

export class GetTelegramAppByIdInputDto implements GetTelegramAppByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  // Phase 1 (T2.3): optional in proto for backward compat. api-gateway MUST
  // pass this from JWT user.organizationId. Phase 2 will make it required.
  // See docs/audits/telegram-multitenancy-audit-2026-08-29.md.
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    required: false,
  })
  @IsUUID()
  organizationId: string;
}

export class GetTelegramAppByIdRequestDto implements GetTelegramAppByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    required: false,
  })
  @IsUUID()
  organizationId: string;
}

export class GetTelegramAppByIdOutputDto implements GetTelegramAppByIdSuccessResponse {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  // @ApiProperty({ example: '' })
  // @IsString()
  // name: string;

  @ApiProperty({ example: '' })
  @IsString()
  apiHash: string;

  @ApiProperty({ example: '0' })
  @IsString()
  apiId: string;

  @ApiProperty({ example: '' })
  @IsString()
  password?: string;

  @ApiProperty({ example: '' })
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  organizationId: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  active: boolean;
}

export class GetTelegramAppByIdResponseDto extends GetTelegramAppByIdOutputDto {}
