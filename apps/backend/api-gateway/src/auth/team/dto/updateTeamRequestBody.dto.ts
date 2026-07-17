import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

/**
 * Per-method request body DTO for `PATCH /auth/teams/:id`.
 *
 * Distinct from `UpdateTeamRequestDto` (full proto request with `id`).
 * The body never carries `id` — the path param is the source of truth.
 */
export class UpdateTeamRequestBodyDto {
  @IsString()
  @ApiProperty({
    description: 'New name for the team',
    example: 'Engineering Team',
    required: true,
  })
  name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'New slug for the team',
    example: 'engineering-team',
    required: false,
  })
  slug?: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: 'Whether the team is publicly visible',
    example: true,
    required: false,
  })
  isPublic?: boolean;
}
