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
  GetTeamErrorResponse,
  GetTeamRequest,
  GetTeamResponse,
  GetTeamSuccessResponse,
  TeamServiceErrorCode,
} from '@proto/auth/team.pb';

export class GetTeamRequestDto implements GetTeamRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the team',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class GetTeamSuccessResponseDto implements GetTeamSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the team',
    example: '550e8400-e29b-41d4-a716-446655440000',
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
    example: '550e8400-e29b-41d4-a716-446655440001',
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

export class GetTeamErrorResponseDto implements GetTeamErrorResponse {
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

export class GetTeamResponseDto implements GetTeamResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: GetTeamSuccessResponseDto,
  })
  success?: GetTeamSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: GetTeamErrorResponseDto,
  })
  error?: GetTeamErrorResponseDto;
}
