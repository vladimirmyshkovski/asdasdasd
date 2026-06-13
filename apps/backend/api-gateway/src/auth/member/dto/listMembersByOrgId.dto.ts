import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import {
  ListMembersByOrgIdErrorResponse,
  ListMembersByOrgIdRequest,
  ListMembersByOrgIdResponse,
  ListMembersByOrgIdSuccessResponse,
  Member,
  MemberServiceErrorCode,
} from '@proto/auth/member.pb';

export class MemberDto implements Member {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the member',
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
    example: '550e8400-e29b-41d4-a716-446655440003',
    required: true,
  })
  roleId: string;

  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the member joined',
    example: 1749600000000,
    required: true,
  })
  joinedAt: number;
}

export class ListMembersByOrgIdRequestDto implements ListMembersByOrgIdRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization to list members for',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class ListMembersByOrgIdSuccessResponseDto implements ListMembersByOrgIdSuccessResponse {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MemberDto)
  @ApiProperty({
    description: 'Array of members belonging to the organization',
    type: [MemberDto],
    required: true,
  })
  members: MemberDto[];

  @IsNumber()
  @ApiProperty({
    description: 'Total number of members matching the query',
    example: 42,
    required: true,
  })
  total: number;
}

export class ListMembersByOrgIdErrorResponseDto implements ListMembersByOrgIdErrorResponse {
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

export class ListMembersByOrgIdResponseDto implements ListMembersByOrgIdResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: ListMembersByOrgIdSuccessResponseDto,
  })
  success?: ListMembersByOrgIdSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: ListMembersByOrgIdErrorResponseDto,
  })
  error?: ListMembersByOrgIdErrorResponseDto;
}
