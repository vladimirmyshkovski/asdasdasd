import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  CreateMemberErrorResponse,
  CreateMemberRequest,
  CreateMemberResponse,
  CreateMemberSuccessResponse,
  MemberServiceErrorCode,
} from '@proto/auth/member.pb';

export class CreateMemberRequestDto implements CreateMemberRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization this member belongs to',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the user account being added as member',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  accountId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the role assigned to this member',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  roleId: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class CreateMemberSuccessResponseDto implements CreateMemberSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the newly created member',
    example: '550e8400-e29b-41d4-a716-446655440003',
    required: true,
  })
  id: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the user account',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  accountId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the assigned role',
    example: '550e8400-e29b-41d4-a716-446655440002',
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

export class CreateMemberErrorResponseDto implements CreateMemberErrorResponse {
  @IsEnum(MemberServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: MemberServiceErrorCode,
    example: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
    required: true,
  })
  code: MemberServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid organizationId provided',
    required: true,
  })
  message: string;
}

export class CreateMemberResponseDto implements CreateMemberResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: CreateMemberSuccessResponseDto,
  })
  success?: CreateMemberSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: CreateMemberErrorResponseDto,
  })
  error?: CreateMemberErrorResponseDto;
}
