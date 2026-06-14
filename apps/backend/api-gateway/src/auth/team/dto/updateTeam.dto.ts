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
  TeamServiceErrorCode,
  UpdateTeamErrorResponse,
  UpdateTeamRequest,
  UpdateTeamResponse,
  UpdateTeamSuccessResponse,
} from '@proto/auth/team.pb';

export class UpdateTeamRequestDto implements UpdateTeamRequest {
  @IsUUID()
  id: string;

  @IsString()
  @ApiProperty({
    description: 'New name for the team',
    example: 'Engineering Team',
    required: true,
  })
  name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'New slug for the team',
    example: 'engineering-team',
    required: false,
  })
  slug?: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: 'Whether the team is publicly visible',
    example: true,
    required: false,
  })
  isPublic?: boolean;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class UpdateTeamSuccessResponseDto implements UpdateTeamSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the updated team',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Unique slug for the team',
    example: 'engineering-team',
    required: true,
  })
  slug: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the team',
    example: 'Engineering Team',
    required: true,
  })
  name: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  organizationId: string;

  @IsBoolean()
  @ApiProperty({
    description: 'Whether the team is publicly visible',
    example: true,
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

export class UpdateTeamErrorResponseDto implements UpdateTeamErrorResponse {
  @IsEnum(TeamServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: TeamServiceErrorCode,
    example: TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND,
    required: true,
  })
  code: TeamServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Team not found',
    required: true,
  })
  message: string;
}

export class UpdateTeamResponseDto implements UpdateTeamResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: UpdateTeamSuccessResponseDto,
  })
  success?: UpdateTeamSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: UpdateTeamErrorResponseDto,
  })
  error?: UpdateTeamErrorResponseDto;
}
