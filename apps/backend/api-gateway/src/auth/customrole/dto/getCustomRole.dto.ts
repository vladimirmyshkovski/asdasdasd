import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import {
  CustomRoleServiceErrorCode,
  GetCustomRoleErrorResponse,
  GetCustomRoleRequest,
  GetCustomRoleResponse,
  GetCustomRoleSuccessResponse,
} from '@proto/auth/customrole.pb';

export class GetCustomRoleRequestDto implements GetCustomRoleRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the custom role',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class GetCustomRoleSuccessResponseDto implements GetCustomRoleSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the custom role',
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

  @ApiProperty({
    description: 'Name of the custom role',
    example: 'Editor',
    required: true,
  })
  name: string;

  @ApiProperty({
    description: 'List of permission strings',
    example: ['read:docs', 'write:docs'],
    type: [String],
    required: true,
  })
  permissions: string[];
}

export class GetCustomRoleErrorResponseDto implements GetCustomRoleErrorResponse {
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

export class GetCustomRoleResponseDto implements GetCustomRoleResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: GetCustomRoleSuccessResponseDto,
  })
  success?: GetCustomRoleSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: GetCustomRoleErrorResponseDto,
  })
  error?: GetCustomRoleErrorResponseDto;
}
