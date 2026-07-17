import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

/**
 * Per-method request body DTO for `POST /auth/organizations`.
 *
 * Distinct from `CreateOrganizationRequestDto` (full proto request that
 * also carries `accountId`). The body never carries `accountId` — the
 * JWT/ApiKey guard injects it from the auth context. Without this
 * narrower DTO, a tampered body could overwrite the authenticated user's
 * `accountId` and create an organization owned by someone else.
 */
export class CreateOrganizationRequestBodyDto {
  @IsString()
  @ApiProperty({
    description: 'Name of the organization',
    example: 'Acme Inc.',
    required: true,
  })
  name: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'Description of the organization',
    example: 'A description of Acme Inc.',
    required: false,
  })
  description?: string;
}
