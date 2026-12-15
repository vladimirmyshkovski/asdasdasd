import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  AccountMembership,
  AuthServiceErrorCode,
  GetCurrentAccountErrorResponse,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
  GetCurrentAccountSuccessResponse,
} from '@proto/auth/account.pb';

export class GetCurrentAccountRequestDto implements GetCurrentAccountRequest {
  /** populated by auth guard from JWT */
  authToken!: string;
}

export class GetCurrentAccountSuccessResponseDto implements GetCurrentAccountSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the authenticated account',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  account: string;

  @IsString()
  @ApiProperty({
    description: 'Email of the authenticated account',
    example: 'user@example.com',
    required: false,
  })
  email?: string;

  @ApiProperty({
    description: 'Organization memberships with role permissions',
    required: false,
  })
  memberships: AccountMembership[];
}

export class GetCurrentAccountErrorResponseDto implements GetCurrentAccountErrorResponse {
  @IsString()
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: AuthServiceErrorCode,
    example: AuthServiceErrorCode.INVALID_AUTH_TOKEN,
    required: true,
  })
  code: AuthServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid authentication token',
    required: true,
  })
  message: string;
}

export class GetCurrentAccountResponseDto implements GetCurrentAccountResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: GetCurrentAccountSuccessResponseDto,
  })
  success?: GetCurrentAccountSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: GetCurrentAccountErrorResponseDto,
  })
  error?: GetCurrentAccountErrorResponseDto;
}
