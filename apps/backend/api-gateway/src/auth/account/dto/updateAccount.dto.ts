import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import {
  AuthServiceErrorCode,
  UpdateAccountErrorResponse,
  UpdateAccountRequest,
  UpdateAccountResponse,
  UpdateAccountSuccessResponse,
} from '@proto/auth/account.pb';

export class UpdateAccountRequestDto implements UpdateAccountRequest {
  /** populated by auth guard from JWT */
  authToken!: string;

  @IsString()
  @ApiProperty({
    description: 'New display name for the account',
    example: 'John Doe',
    required: true,
  })
  name: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'URL of the new avatar image',
    example: 'https://cdn.example.com/avatars/john.png',
    required: false,
  })
  avatarUrl?: string;
}

export class UpdateAccountSuccessResponseDto implements UpdateAccountSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the account',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  account: string;

  @IsString()
  @ApiProperty({
    description: 'Updated display name',
    example: 'John Doe',
    required: true,
  })
  name: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'Email of the account',
    example: 'user@example.com',
    required: false,
  })
  email?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'URL of the avatar image',
    example: 'https://cdn.example.com/avatars/john.png',
    required: false,
  })
  avatarUrl?: string;
}

export class UpdateAccountErrorResponseDto implements UpdateAccountErrorResponse {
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

export class UpdateAccountResponseDto implements UpdateAccountResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: UpdateAccountSuccessResponseDto,
  })
  success?: UpdateAccountSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: UpdateAccountErrorResponseDto,
  })
  error?: UpdateAccountErrorResponseDto;
}
