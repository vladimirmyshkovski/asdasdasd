import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ListOrganizationsErrorResponse,
  ListOrganizationsRequest,
  ListOrganizationsResponse,
  ListOrganizationsSuccessResponse,
  OrganizationServiceErrorCode,
} from '@proto/auth/organization.pb';
import { OrganizationDto } from './organization.dto';

export class ListOrganizationsRequestDto implements ListOrganizationsRequest {
  /**
   * Populated by JwtAuthGuard from JWT payload (user.account).
   * Hidden from Swagger documentation — the gateway injects it,
   * clients must NOT send it directly.
   */
  @IsUUID()
  @ApiHideProperty()
  accountId!: string;
}

export class ListOrganizationsSuccessResponseDto implements ListOrganizationsSuccessResponse {
  @ValidateNested({ each: true })
  @Type(() => OrganizationDto)
  @ApiProperty({
    description: 'List of organizations',
    type: [OrganizationDto],
    required: true,
  })
  organizations: OrganizationDto[];

  @IsNumber()
  @ApiProperty({
    description: 'Total number of organizations',
    example: 5,
    required: true,
  })
  total: number;
}

export class ListOrganizationsErrorResponseDto implements ListOrganizationsErrorResponse {
  @IsEnum(OrganizationServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: OrganizationServiceErrorCode,
    example: OrganizationServiceErrorCode.INVALID_ARGUMENT,
    required: true,
  })
  code: OrganizationServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Invalid accountId provided',
    required: true,
  })
  message: string;
}

export class ListOrganizationsResponseDto implements ListOrganizationsResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: ListOrganizationsSuccessResponseDto,
  })
  success?: ListOrganizationsSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: ListOrganizationsErrorResponseDto,
  })
  error?: ListOrganizationsErrorResponseDto;
}
