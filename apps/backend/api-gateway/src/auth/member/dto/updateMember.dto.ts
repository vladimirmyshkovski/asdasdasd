import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  MemberServiceErrorCode,
  UpdateMemberErrorResponse,
  UpdateMemberRequest,
  UpdateMemberResponse,
  UpdateMemberSuccessResponse,
} from '@proto/auth/member.pb';

export class UpdateMemberRequestDto implements UpdateMemberRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the member to update',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the new role to assign',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  roleId: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class UpdateMemberSuccessResponseDto implements UpdateMemberSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the updated member',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the user account',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  accountId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the assigned role',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  roleId: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the member joined',
    example: 1749600000000,
    required: false,
  })
  joinedAt?: number;
}

export class UpdateMemberErrorResponseDto implements UpdateMemberErrorResponse {
  @IsEnum(MemberServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: MemberServiceErrorCode,
    example: MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND,
    required: true,
  })
  code: MemberServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Member not found',
    required: true,
  })
  message: string;
}

export class UpdateMemberResponseDto implements UpdateMemberResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: UpdateMemberSuccessResponseDto,
  })
  success?: UpdateMemberSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: UpdateMemberErrorResponseDto,
  })
  error?: UpdateMemberErrorResponseDto;
}
