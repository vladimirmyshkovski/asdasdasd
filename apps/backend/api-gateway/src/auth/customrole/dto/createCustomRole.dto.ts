import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsString, IsUUID } from 'class-validator';
import {
  CreateCustomRoleErrorResponse,
  CreateCustomRoleRequest,
  CreateCustomRoleResponse,
  CreateCustomRoleSuccessResponse,
  CustomRoleServiceErrorCode,
} from '@proto/auth/customrole.pb';

export class CreateCustomRoleRequestDto implements CreateCustomRoleRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization to create the role in',
    example: '550e8400-e29b-41d4-a716-446655440000',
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
    description: 'List of permission strings',
    example: ['read:docs', 'write:docs'],
    type: [String],
    required: true,
  })
  permissions: string[];

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class CreateCustomRoleSuccessResponseDto implements CreateCustomRoleSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the newly created custom role',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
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
    description: 'List of permission strings',
    example: ['read:docs', 'write:docs'],
    type: [String],
    required: true,
  })
  permissions: string[];
}

export class CreateCustomRoleErrorResponseDto implements CreateCustomRoleErrorResponse {
  @IsEnum(CustomRoleServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: CustomRoleServiceErrorCode,
    example: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
    required: true,
  })
  code: CustomRoleServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid organizationId provided',
    required: true,
  })
  message: string;
}

export class CreateCustomRoleResponseDto implements CreateCustomRoleResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: CreateCustomRoleSuccessResponseDto,
  })
  success?: CreateCustomRoleSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: CreateCustomRoleErrorResponseDto,
  })
  error?: CreateCustomRoleErrorResponseDto;
}
