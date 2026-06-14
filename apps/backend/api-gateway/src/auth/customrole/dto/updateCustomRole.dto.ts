import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import {
  CustomRoleServiceErrorCode,
  UpdateCustomRoleErrorResponse,
  UpdateCustomRoleRequest,
  UpdateCustomRoleResponse,
  UpdateCustomRoleSuccessResponse,
} from '@proto/auth/customrole.pb';

export class UpdateCustomRoleRequestDto implements UpdateCustomRoleRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the custom role to update',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'New name for the custom role',
    example: 'Admin',
    required: false,
  })
  name?: string;

  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Updated list of permission strings',
    example: ['read:docs', 'write:docs', 'admin:docs'],
    type: [String],
    required: true,
  })
  permissions: string[];

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class UpdateCustomRoleSuccessResponseDto implements UpdateCustomRoleSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the updated custom role',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  organizationId: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the custom role',
    example: 'Admin',
    required: true,
  })
  name: string;

  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'List of permission strings',
    example: ['read:docs', 'write:docs', 'admin:docs'],
    type: [String],
    required: true,
  })
  permissions: string[];
}

export class UpdateCustomRoleErrorResponseDto implements UpdateCustomRoleErrorResponse {
  @IsEnum(CustomRoleServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: CustomRoleServiceErrorCode,
    example: CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND,
    required: true,
  })
  code: CustomRoleServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Custom role not found',
    required: true,
  })
  message: string;
}

export class UpdateCustomRoleResponseDto implements UpdateCustomRoleResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: UpdateCustomRoleSuccessResponseDto,
  })
  success?: UpdateCustomRoleSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: UpdateCustomRoleErrorResponseDto,
  })
  error?: UpdateCustomRoleErrorResponseDto;
}
