import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import {
  DeleteOrganizationErrorResponse,
  DeleteOrganizationRequest,
  DeleteOrganizationResponse,
  DeleteOrganizationSuccessResponse,
  OrganizationServiceErrorCode,
} from '@proto/auth/organization.pb';

export class DeleteOrganizationRequestDto implements DeleteOrganizationRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization to delete',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class DeleteOrganizationSuccessResponseDto implements DeleteOrganizationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the deleted organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class DeleteOrganizationErrorResponseDto implements DeleteOrganizationErrorResponse {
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

export class DeleteOrganizationResponseDto implements DeleteOrganizationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: DeleteOrganizationSuccessResponseDto,
  })
  success?: DeleteOrganizationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: DeleteOrganizationErrorResponseDto,
  })
  error?: DeleteOrganizationErrorResponseDto;
}
