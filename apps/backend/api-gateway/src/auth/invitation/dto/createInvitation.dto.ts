import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNumber, IsString, IsUUID } from 'class-validator';
import {
  CreateInvitationErrorResponse,
  CreateInvitationRequest,
  CreateInvitationResponse,
  CreateInvitationSuccessResponse,
  InvitationServiceErrorCode,
} from '@proto/auth/invitation.pb';

export class CreateInvitationRequestDto implements CreateInvitationRequest {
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
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the role to assign',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  roleId: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class CreateInvitationSuccessResponseDto implements CreateInvitationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the created invitation',
    example: '550e8400-e29b-41d4-a716-446655440003',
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
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the assigned role',
    example: '550e8400-e29b-41d4-a716-446655440001',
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

export class CreateInvitationErrorResponseDto implements CreateInvitationErrorResponse {
  @IsEnum(InvitationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: InvitationServiceErrorCode,
    example: InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
    required: true,
  })
  code: InvitationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid email address',
    required: true,
  })
  message: string;
}

export class CreateInvitationResponseDto implements CreateInvitationResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: CreateInvitationSuccessResponseDto,
  })
  success?: CreateInvitationSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: CreateInvitationErrorResponseDto,
  })
  error?: CreateInvitationErrorResponseDto;
}
