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
  CustomRoleServiceErrorCode,
  ListCustomRolesByOrgIdErrorResponse,
  ListCustomRolesByOrgIdRequest,
  ListCustomRolesByOrgIdResponse,
  ListCustomRolesByOrgIdSuccessResponse,
} from '@proto/auth/customrole.pb';
import { CustomRoleDto } from './customRole.dto';

export class ListCustomRolesByOrgIdRequestDto implements ListCustomRolesByOrgIdRequest {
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

export class ListCustomRolesByOrgIdSuccessResponseDto implements ListCustomRolesByOrgIdSuccessResponse {
  @ValidateNested({ each: true })
  @Type(() => CustomRoleDto)
  @ApiProperty({
    description: 'List of custom roles',
    type: [CustomRoleDto],
    required: true,
  })
  customRoles: CustomRoleDto[];

  @IsNumber()
  @ApiProperty({
    description: 'Total number of custom roles',
    example: 5,
    required: true,
  })
  total: number;
}

export class ListCustomRolesByOrgIdErrorResponseDto implements ListCustomRolesByOrgIdErrorResponse {
  @IsEnum(CustomRoleServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: CustomRoleServiceErrorCode,
    example: CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
    required: true,
  })
  code: CustomRoleServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid organizationId provided',
    required: true,
  })
  message: string;
}

export class ListCustomRolesByOrgIdResponseDto implements ListCustomRolesByOrgIdResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: ListCustomRolesByOrgIdSuccessResponseDto,
  })
  success?: ListCustomRolesByOrgIdSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: ListCustomRolesByOrgIdErrorResponseDto,
  })
  error?: ListCustomRolesByOrgIdErrorResponseDto;
}
