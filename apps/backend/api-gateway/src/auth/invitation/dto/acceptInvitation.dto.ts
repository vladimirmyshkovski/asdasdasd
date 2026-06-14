import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  AcceptInvitationErrorResponse,
  AcceptInvitationRequest,
  AcceptInvitationResponse,
  AcceptInvitationSuccessResponse,
  InvitationServiceErrorCode,
} from '@proto/auth/invitation.pb';

export class AcceptInvitationRequestDto implements AcceptInvitationRequest {
  @IsString()
  @ApiProperty({
    description: 'Invitation token',
    example: 'inv_abc123def456',
    required: true,
  })
  token: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class AcceptInvitationSuccessResponseDto implements AcceptInvitationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the invitation',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Email address of the accepted user',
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
  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the user joined',
    example: 1749600000000,
    required: false,
  })
  joinedAt?: number;
}

export class AcceptInvitationErrorResponseDto implements AcceptInvitationErrorResponse {
  @IsEnum(InvitationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: InvitationServiceErrorCode,
    example: InvitationServiceErrorCode.INVITATION_ALREADY_ACCEPTED,
    required: true,
  })
  code: InvitationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invitation has already been accepted',
    required: true,
  })
  message: string;
}

export class AcceptInvitationResponseDto implements AcceptInvitationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: AcceptInvitationSuccessResponseDto,
  })
  success?: AcceptInvitationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: AcceptInvitationErrorResponseDto,
  })
  error?: AcceptInvitationErrorResponseDto;
}
