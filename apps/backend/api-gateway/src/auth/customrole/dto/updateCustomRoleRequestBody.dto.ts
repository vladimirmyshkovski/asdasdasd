import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';

/**
 * Per-method request body DTO for `PATCH /auth/customroles/:id`.
 *
 * Distinct from `UpdateCustomRoleRequestDto` (proto-shaped class used
 * for Swagger documentation of the full request). The body never carries
 * `id` — the path param is the source of truth — and `permissions` is
 * optional in the update flow: clients can rename a role (`PATCH {name}`)
 * without re-sending the full permission array.
 */
export class UpdateCustomRoleRequestBodyDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'New name for the custom role',
    example: 'Admin',
    required: false,
  })
  name?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Updated list of permission strings',
    example: ['OrgInvite', 'OrgChangeRoles'],
    type: [String],
    required: false,
  })
  permissions?: string[];
}
