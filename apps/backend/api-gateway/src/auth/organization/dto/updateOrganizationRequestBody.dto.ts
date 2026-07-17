import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

/**
 * Per-method request body DTO for `PATCH /auth/organizations/:id`.
 *
 * Distinct from `UpdateOrganizationRequestDto` (full proto request with
 * `id`). The body never carries `id` — the path param is the source
 * of truth.
 */
export class UpdateOrganizationRequestBodyDto {
  @IsString()
  @ApiProperty({
    description: 'New name for the organization',
    example: 'Acme Corp.',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'New description for the organization',
    example: 'Updated description',
    required: true,
  })
  description: string;
}
