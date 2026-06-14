import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsString, IsUUID } from 'class-validator';
import { Invitation } from '@proto/auth/invitation.pb';

export class InvitationDto implements Invitation {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the invitation',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;

  @IsString()
  @ApiProperty({
    description: 'Email address of the invited user',
    example: 'user@example.com',
    required: true,
  })
  email: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the organization',
    example: '550e8400-e29b-41d4-a716-446655440001',
    required: true,
  })
  organizationId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the role assigned',
    example: '550e8400-e29b-41d4-a716-446655440002',
    required: true,
  })
  roleId: string;

  @IsString()
  @ApiProperty({
    description: 'Unique invitation token',
    example: 'inv_abc123def456',
    required: true,
  })
  token: string;

  @IsNumber()
  @ApiProperty({
    description: 'Unix timestamp (ms) when the invitation expires',
    example: 1749600000000,
    required: true,
  })
  expiresAt: number;

  @IsBoolean()
  @ApiProperty({
    description: 'Whether the invitation has been accepted',
    example: false,
    required: true,
  })
  accepted: boolean;
}
