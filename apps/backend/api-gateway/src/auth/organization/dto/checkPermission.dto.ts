import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsString, IsUUID } from 'class-validator';
import {
  CheckPermissionErrorResponse,
  CheckPermissionRequest,
  CheckPermissionResponse,
  CheckPermissionSuccessResponse,
  OrganizationServiceErrorCode,
} from '@proto/auth/organization.pb';

export class CheckPermissionRequestDto implements CheckPermissionRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the account',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  accountId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  organizationId: string;

  @IsString()
  @ApiProperty({
    description: 'Permission string to check',
    example: 'read:docs',
    required: true,
  })
  permission: string;
}

export class CheckPermissionSuccessResponseDto implements CheckPermissionSuccessResponse {
  @IsBoolean()
  @ApiProperty({
    description: 'Whether the account has the specified permission',
    example: true,
    required: true,
  })
  hasPermission: boolean;
}

export class CheckPermissionErrorResponseDto implements CheckPermissionErrorResponse {
  @IsEnum(OrganizationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: OrganizationServiceErrorCode,
    example: OrganizationServiceErrorCode.INVALID_ARGUMENT,
    required: true,
  })
  code: OrganizationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid accountId provided',
    required: true,
  })
  message: string;
}

export class CheckPermissionResponseDto implements CheckPermissionResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: CheckPermissionSuccessResponseDto,
  })
  success?: CheckPermissionSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: CheckPermissionErrorResponseDto,
  })
  error?: CheckPermissionErrorResponseDto;
}
