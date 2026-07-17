import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

/**
 * Per-method request body DTO for `PATCH /auth/members/:id`.
 *
 * Distinct from `UpdateMemberRequestDto` (which is the full proto-shaped
 * request with `id`). The body never carries `id` — the path param is
 * the source of truth — so the controller method accepts a narrower
 * DTO that doesn't risk accepting a tampered `id` in the body.
 */
export class UpdateMemberRequestBodyDto {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the new role to assign',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  roleId: string;
}
