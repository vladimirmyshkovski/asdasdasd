import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import {
  DeleteMemberErrorResponse,
  DeleteMemberRequest,
  DeleteMemberResponse,
  DeleteMemberSuccessResponse,
  MemberServiceErrorCode,
} from '@proto/auth/member.pb';

export class DeleteMemberRequestDto implements DeleteMemberRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the member to delete',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class DeleteMemberSuccessResponseDto implements DeleteMemberSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the deleted member',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class DeleteMemberErrorResponseDto implements DeleteMemberErrorResponse {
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

export class DeleteMemberResponseDto implements DeleteMemberResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: DeleteMemberSuccessResponseDto,
  })
  success?: DeleteMemberSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: DeleteMemberErrorResponseDto,
  })
  error?: DeleteMemberErrorResponseDto;
}
