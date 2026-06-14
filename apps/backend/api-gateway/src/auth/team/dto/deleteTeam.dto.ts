import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import {
  DeleteTeamErrorResponse,
  DeleteTeamRequest,
  DeleteTeamResponse,
  DeleteTeamSuccessResponse,
  TeamServiceErrorCode,
} from '@proto/auth/team.pb';

export class DeleteTeamRequestDto implements DeleteTeamRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the team to delete',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  /** populated by auth guard from JWT */
  authToken!: string;
}

export class DeleteTeamSuccessResponseDto implements DeleteTeamSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the deleted team',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class DeleteTeamErrorResponseDto implements DeleteTeamErrorResponse {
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

export class DeleteTeamResponseDto implements DeleteTeamResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: DeleteTeamSuccessResponseDto,
  })
  success?: DeleteTeamSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: DeleteTeamErrorResponseDto,
  })
  error?: DeleteTeamErrorResponseDto;
}
