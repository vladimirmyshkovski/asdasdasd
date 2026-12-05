import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsUUID } from 'class-validator';
import {
  UpdateTelegramAppByIdRequest,
  UpdateTelegramAppByIdResponse,
} from '@proto/telegram/app.pb';

export class DeactivateByIdInputDto implements UpdateTelegramAppByIdRequest {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  // Phase 1 (T2.3): optional for backward compat. api-gateway MUST pass
  // this from JWT user.organizationId. Phase 2 will make required.
  // See docs/audits/telegram-multitenancy-audit-2026-08-29.md.
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    required: false,
  })
  @IsUUID()
  organizationId: string;
}

export class DeactivateByIdRequestDto extends DeactivateByIdInputDto {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  active: false;
}

export class DeactivateByIdOutputDto implements UpdateTelegramAppByIdResponse {}

export class DeactivateByIdResponseDto extends DeactivateByIdOutputDto {}
