import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  GetMemberErrorResponse,
  GetMemberRequest,
  GetMemberResponse,
  GetMemberSuccessResponse,
  MemberServiceErrorCode,
} from '@proto/auth/member.pb';

export class GetMemberRequestDto implements GetMemberRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the member to retrieve',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class GetMemberSuccessResponseDto implements GetMemberSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the member',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization this member belongs to',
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
    example: '550e8400-e29b-41d4-a716-446655440003',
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

export class GetMemberErrorResponseDto implements GetMemberErrorResponse {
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

export class GetMemberResponseDto implements GetMemberResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: GetMemberSuccessResponseDto,
  })
  success?: GetMemberSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: GetMemberErrorResponseDto,
  })
  error?: GetMemberErrorResponseDto;
}
