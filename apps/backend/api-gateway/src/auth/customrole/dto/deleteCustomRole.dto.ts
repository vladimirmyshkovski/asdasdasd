import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID } from 'class-validator';
import {
  CustomRoleServiceErrorCode,
  DeleteCustomRoleErrorResponse,
  DeleteCustomRoleRequest,
  DeleteCustomRoleResponse,
  DeleteCustomRoleSuccessResponse,
} from '@proto/auth/customrole.pb';

// `id` is taken from the URL via @Param('id'), not from the body, so it is
// not declared on the request DTO. We `Omit<DeleteCustomRoleRequest, 'id'>`
// to drop the required proto field that the global ValidationPipe would
// otherwise demand in the request body.
export class DeleteCustomRoleRequestDto implements Omit<
  DeleteCustomRoleRequest,
  'id'
> {}

export class DeleteCustomRoleSuccessResponseDto implements DeleteCustomRoleSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the deleted custom role',
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: true,
  })
  id: string;
}

export class DeleteCustomRoleErrorResponseDto implements DeleteCustomRoleErrorResponse {
  @IsEnum(CustomRoleServiceErrorCode)
  @ApiProperty({
    description: 'Error code identifying the failure reason',
    enum: CustomRoleServiceErrorCode,
    example: CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND,
    required: true,
  })
  code: CustomRoleServiceErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error message',
    example: 'Custom role not found',
    required: true,
  })
  message: string;
}

export class DeleteCustomRoleResponseDto implements DeleteCustomRoleResponse {
  @ApiProperty({
    description: 'Present when the call succeeded',
    required: false,
    type: DeleteCustomRoleSuccessResponseDto,
  })
  success?: DeleteCustomRoleSuccessResponseDto;

  @ApiProperty({
    description: 'Present when the call failed',
    required: false,
    type: DeleteCustomRoleErrorResponseDto,
  })
  error?: DeleteCustomRoleErrorResponseDto;
}
