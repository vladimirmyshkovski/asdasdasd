import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  OrganizationServiceErrorCode,
  UpdateOrganizationErrorResponse,
  UpdateOrganizationRequest,
  UpdateOrganizationResponse,
  UpdateOrganizationSuccessResponse,
} from '@proto/auth/organization.pb';

export class UpdateOrganizationRequestDto implements UpdateOrganizationRequest {
  @IsUUID()
  id: string;

  @IsString()
  @ApiProperty({
    description: 'New name for the organization',
    example: 'Acme Corp.',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'New description for the organization',
    example: 'Updated description',
    required: true,
  })
  description: string;
}

export class UpdateOrganizationSuccessResponseDto implements UpdateOrganizationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the updated organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the organization',
    example: 'Acme Corp.',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Description of the organization',
    example: 'Updated description',
    required: true,
  })
  description: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the organization was created',
    example: 1749600000000,
    required: false,
  })
  createdAt?: number;
}

export class UpdateOrganizationErrorResponseDto implements UpdateOrganizationErrorResponse {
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

export class UpdateOrganizationResponseDto implements UpdateOrganizationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: UpdateOrganizationSuccessResponseDto,
  })
  success?: UpdateOrganizationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: UpdateOrganizationErrorResponseDto,
  })
  error?: UpdateOrganizationErrorResponseDto;
}
