import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsString, IsUUID } from 'class-validator';
import {
  OrganizationServiceErrorCode,
  SoftDeleteOrganizationErrorResponse,
  SoftDeleteOrganizationRequest,
  SoftDeleteOrganizationResponse,
  SoftDeleteOrganizationSuccessResponse,
} from '@proto/auth/organization.pb';

export class SoftDeleteOrganizationRequestDto implements SoftDeleteOrganizationRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization to soft-delete',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiHideProperty()
  accountId!: string;
}

export class SoftDeleteOrganizationSuccessResponseDto implements SoftDeleteOrganizationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the soft-deleted organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsNumber()
  @ApiProperty({
    description: 'Epoch milliseconds when soft-delete took effect',
    example: 1720454400000,
    required: true,
  })
  deletedAt: number;
}

export class SoftDeleteOrganizationErrorResponseDto implements SoftDeleteOrganizationErrorResponse {
  @IsEnum(OrganizationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: OrganizationServiceErrorCode,
    example: OrganizationServiceErrorCode.ORG_NOT_FOUND,
    required: true,
  })
  code: OrganizationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Organization not found',
    required: true,
  })
  message: string;
}

export class SoftDeleteOrganizationResponseDto implements SoftDeleteOrganizationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: SoftDeleteOrganizationSuccessResponseDto,
  })
  success?: SoftDeleteOrganizationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: SoftDeleteOrganizationErrorResponseDto,
  })
  error?: SoftDeleteOrganizationErrorResponseDto;
}
