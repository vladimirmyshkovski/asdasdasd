import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  CreateOrganizationErrorResponse,
  CreateOrganizationRequest,
  CreateOrganizationResponse,
  CreateOrganizationSuccessResponse,
  OrganizationServiceErrorCode,
} from '@proto/auth/organization.pb';

export class CreateOrganizationRequestDto implements CreateOrganizationRequest {
  @IsString()
  @ApiProperty({
    description: 'Name of the organization',
    example: 'Acme Inc.',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Description of the organization',
    example: 'A description of Acme Inc.',
    required: true,
  })
  description: string;

  /**
   * Populated by JwtAuthGuard from JWT payload (user.account).
   * Hidden from Swagger documentation — the gateway injects it,
   * clients must NOT send it directly.
   */
  @IsUUID()
  @ApiHideProperty()
  accountId!: string;
}

export class CreateOrganizationSuccessResponseDto implements CreateOrganizationSuccessResponse {
  @IsString()
  @ApiProperty({
    description: 'UUID of the newly created organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the organization',
    example: 'Acme Inc.',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Description of the organization',
    example: 'A description of Acme Inc.',
    required: true,
  })
  description: string;
}

export class CreateOrganizationErrorResponseDto implements CreateOrganizationErrorResponse {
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
    example: 'Organization name is required',
    required: true,
  })
  message: string;
}

export class CreateOrganizationResponseDto implements CreateOrganizationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: true,
    type: CreateOrganizationSuccessResponseDto,
  })
  success?: CreateOrganizationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: true,
    type: CreateOrganizationErrorResponseDto,
  })
  error?: CreateOrganizationErrorResponseDto;
}
