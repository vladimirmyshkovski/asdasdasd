import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  InvitationServiceErrorCode,
  ListInvitationsByOrgIdErrorResponse,
  ListInvitationsByOrgIdRequest,
  ListInvitationsByOrgIdResponse,
  ListInvitationsByOrgIdSuccessResponse,
} from '@proto/auth/invitation.pb';
import { InvitationDto } from './invitation.dto';

export class ListInvitationsByOrgIdRequestDto implements ListInvitationsByOrgIdRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class ListInvitationsByOrgIdSuccessResponseDto implements ListInvitationsByOrgIdSuccessResponse {
  @ValidateNested({ each: true })
  @Type(() => InvitationDto)
  @ApiProperty({
    description: 'List of invitations',
    type: [InvitationDto],
    required: true,
  })
  invitations: InvitationDto[];

  @IsNumber()
  @ApiProperty({
    description: 'Total number of invitations',
    example: 5,
    required: true,
  })
  total: number;
}

export class ListInvitationsByOrgIdErrorResponseDto implements ListInvitationsByOrgIdErrorResponse {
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
    example: 'Invalid organizationId provided',
    required: true,
  })
  message: string;
}

export class ListInvitationsByOrgIdResponseDto implements ListInvitationsByOrgIdResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: ListInvitationsByOrgIdSuccessResponseDto,
  })
  success?: ListInvitationsByOrgIdSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: ListInvitationsByOrgIdErrorResponseDto,
  })
  error?: ListInvitationsByOrgIdErrorResponseDto;
}
