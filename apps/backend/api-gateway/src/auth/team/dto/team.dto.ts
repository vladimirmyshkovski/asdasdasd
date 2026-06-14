import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { Team } from '@proto/auth/team.pb';

export class TeamDto implements Team {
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
    description: 'UUID of the organization this team belongs to',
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
