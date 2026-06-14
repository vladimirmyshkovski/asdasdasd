import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  CreateTeamErrorResponse,
  CreateTeamRequest,
  CreateTeamResponse,
  CreateTeamSuccessResponse,
  TeamServiceErrorCode,
} from '@proto/auth/team.pb';

export class CreateTeamRequestDto implements CreateTeamRequest {
  @IsString()
  @ApiProperty({
    description: 'Name of the team',
    example: 'Engineering',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Unique slug for the team',
    example: 'engineering',
    required: true,
  })
  slug: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsBoolean()
  @ApiProperty({
    description: 'Whether the team is publicly visible',
    example: false,
    required: true,
  })
  isPublic: boolean;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class CreateTeamSuccessResponseDto implements CreateTeamSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the created team',
    example: '550e8400-e29b-41d4-a716-446655440003',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Unique slug for the team',
    example: 'engineering',
    required: true,
  })
  slug: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the team',
    example: 'Engineering',
    required: true,
  })
  name: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  @IsBoolean()
  @ApiProperty({
    description: 'Whether the team is publicly visible',
    example: false,
    required: true,
  })
  isPublic: boolean;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the team was created',
    example: 1749600000000,
    required: false,
  })
  createdAt?: number;
}

export class CreateTeamErrorResponseDto implements CreateTeamErrorResponse {
  @IsEnum(TeamServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: TeamServiceErrorCode,
    example: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
    required: true,
  })
  code: TeamServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid team name provided',
    required: true,
  })
  message: string;
}

export class CreateTeamResponseDto implements CreateTeamResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: CreateTeamSuccessResponseDto,
  })
  success?: CreateTeamSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: CreateTeamErrorResponseDto,
  })
  error?: CreateTeamErrorResponseDto;
}
