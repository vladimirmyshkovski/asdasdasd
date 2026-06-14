import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { Organization } from '@proto/auth/organization.pb';

export class OrganizationDto implements Organization {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Name of the organization',
    example: 'Acme Inc.',
    required: true,
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Description of the organization',
    example: 'A description of Acme Inc.',
    required: true,
  })
  description: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the organization was created',
    example: 1749600000000,
    required: false,
  })
  createdAt?: number;
}
