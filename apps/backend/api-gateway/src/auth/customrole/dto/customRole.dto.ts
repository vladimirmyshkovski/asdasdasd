import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, IsUUID } from 'class-validator';
import { CustomRole } from '@proto/auth/customrole.pb';

export class CustomRoleDto implements CustomRole {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the custom role',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization this role belongs to',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  organizationId: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the custom role',
    example: 'Editor',
    required: true,
  })
  name: string;

  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'List of permission strings assigned to this role',
    example: ['read:docs', 'write:docs'],
    type: [String],
    required: true,
  })
  permissions: string[];
}
