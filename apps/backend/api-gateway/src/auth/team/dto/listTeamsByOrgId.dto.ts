import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ListTeamsByOrgIdErrorResponse,
  ListTeamsByOrgIdRequest,
  ListTeamsByOrgIdResponse,
  ListTeamsByOrgIdSuccessResponse,
  TeamServiceErrorCode,
} from '@proto/auth/team.pb';
import { TeamDto } from './team.dto';

export class ListTeamsByOrgIdRequestDto implements ListTeamsByOrgIdRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  organizationId: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class ListTeamsByOrgIdSuccessResponseDto implements ListTeamsByOrgIdSuccessResponse {
  @ValidateNested({ each: true })
  @Type(() => TeamDto)
  @ApiProperty({
    description: 'List of teams',
    type: [TeamDto],
    required: true,
  })
  teams: TeamDto[];

  @IsNumber()
  @ApiProperty({
    description: 'Total number of teams',
    example: 5,
    required: true,
  })
  total: number;
}

export class ListTeamsByOrgIdErrorResponseDto implements ListTeamsByOrgIdErrorResponse {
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
    example: 'Invalid organizationId provided',
    required: true,
  })
  message: string;
}

export class ListTeamsByOrgIdResponseDto implements ListTeamsByOrgIdResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: ListTeamsByOrgIdSuccessResponseDto,
  })
  success?: ListTeamsByOrgIdSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: ListTeamsByOrgIdErrorResponseDto,
  })
  error?: ListTeamsByOrgIdErrorResponseDto;
}
