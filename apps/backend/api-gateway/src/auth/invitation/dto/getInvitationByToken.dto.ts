import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNumber, IsString, IsUUID } from 'class-validator';
import {
  GetInvitationByTokenErrorResponse,
  GetInvitationByTokenRequest,
  GetInvitationByTokenResponse,
  GetInvitationByTokenSuccessResponse,
  InvitationServiceErrorCode,
} from '@proto/auth/invitation.pb';

export class GetInvitationByTokenRequestDto implements GetInvitationByTokenRequest {
  @IsString()
  @ApiProperty({
    description: 'Unique invitation token',
    example: 'inv_abc123def456',
    required: true,
  })
  token: string;
}

export class GetInvitationByTokenSuccessResponseDto implements GetInvitationByTokenSuccessResponse {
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

  @IsString()
  @ApiProperty({
    description: 'Unique invitation token',
    example: 'inv_abc123def456',
    required: true,
  })
  token: string;

  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the invitation expires',
    example: 1749600000000,
    required: true,
  })
  expiresAt: number;

  @IsBoolean()
  @ApiProperty({
    description: 'Whether the invitation has been accepted',
    example: false,
    required: true,
  })
  accepted: boolean;
}

export class GetInvitationByTokenErrorResponseDto implements GetInvitationByTokenErrorResponse {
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

export class GetInvitationByTokenResponseDto implements GetInvitationByTokenResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: GetInvitationByTokenSuccessResponseDto,
  })
  success?: GetInvitationByTokenSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: GetInvitationByTokenErrorResponseDto,
  })
  error?: GetInvitationByTokenErrorResponseDto;
}
