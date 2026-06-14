import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import {
  InvitationServiceErrorCode,
  RevokeInvitationErrorResponse,
  RevokeInvitationRequest,
  RevokeInvitationResponse,
  RevokeInvitationSuccessResponse,
} from '@proto/auth/invitation.pb';

export class RevokeInvitationRequestDto implements RevokeInvitationRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the invitation to revoke',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class RevokeInvitationSuccessResponseDto implements RevokeInvitationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the revoked invitation',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class RevokeInvitationErrorResponseDto implements RevokeInvitationErrorResponse {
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

export class RevokeInvitationResponseDto implements RevokeInvitationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: RevokeInvitationSuccessResponseDto,
  })
  success?: RevokeInvitationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: RevokeInvitationErrorResponseDto,
  })
  error?: RevokeInvitationErrorResponseDto;
}
