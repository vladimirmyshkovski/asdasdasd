import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsString, IsUUID } from 'class-validator';
import {
  LeaveOrganizationErrorResponse,
  LeaveOrganizationRequest,
  LeaveOrganizationResponse,
  LeaveOrganizationSuccessResponse,
  OrganizationServiceErrorCode,
} from '@proto/auth/organization.pb';

export class LeaveOrganizationRequestDto implements LeaveOrganizationRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization to leave',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiHideProperty()
  accountId!: string;
}

export class LeaveOrganizationSuccessResponseDto implements LeaveOrganizationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsBoolean()
  @ApiProperty({
    description: 'True if the leaving account was the Owner',
    example: false,
    required: true,
  })
  wasOwner: boolean;

  @IsBoolean()
  @ApiProperty({
    description:
      'True if the organization itself was soft-deleted (Owner+solo case)',
    example: false,
    required: true,
  })
  organizationDeleted: boolean;
}

export class LeaveOrganizationErrorResponseDto implements LeaveOrganizationErrorResponse {
  @IsEnum(OrganizationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: OrganizationServiceErrorCode,
    example: OrganizationServiceErrorCode.TRANSFER_REQUIRED,
    required: true,
  })
  code: OrganizationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Owner must transfer ownership before leaving',
    required: true,
  })
  message: string;
}

export class LeaveOrganizationResponseDto implements LeaveOrganizationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: LeaveOrganizationSuccessResponseDto,
  })
  success?: LeaveOrganizationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: LeaveOrganizationErrorResponseDto,
  })
  error?: LeaveOrganizationErrorResponseDto;
}
