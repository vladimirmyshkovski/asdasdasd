import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  GetInvitationErrorResponse,
  GetInvitationRequest,
  GetInvitationResponse,
  GetInvitationSuccessResponse,
  InvitationServiceErrorCode,
} from '@proto/auth/invitation.pb';

export class GetInvitationRequestDto implements GetInvitationRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the invitation',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class GetInvitationSuccessResponseDto implements GetInvitationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the invitation',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Email address of the invited user',
    example: 'user@example.com',
    required: true,
  })
  email: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the role assigned',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  roleId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Unique invitation token',
    example: 'inv_abc123def456',
    required: false,
  })
  token?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the invitation expires',
    example: 1749600000000,
    required: false,
  })
  expiresAt?: number;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: 'Whether the invitation has been accepted',
    example: false,
    required: false,
  })
  accepted?: boolean;
}

export class GetInvitationErrorResponseDto implements GetInvitationErrorResponse {
  @IsEnum(InvitationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: InvitationServiceErrorCode,
    example: InvitationServiceErrorCode.INVITATION_ENTITY_NOT_FOUND,
    required: true,
  })
  code: InvitationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invitation not found',
    required: true,
  })
  message: string;
}

export class GetInvitationResponseDto implements GetInvitationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: GetInvitationSuccessResponseDto,
  })
  success?: GetInvitationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: GetInvitationErrorResponseDto,
  })
  error?: GetInvitationErrorResponseDto;
}
