import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CustomRoleServiceErrorCode } from '@proto/auth/customrole.pb';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

/**
 * Map a CustomRoleService gRPC error code to the appropriate NestJS HTTP exception.
 *
 * Mapping follows the HTTP Status Mapping Convention defined in
 * `.omo/notepads/auth-rest-controllers/learnings.md`:
 *   - *_INVALID_ARGUMENT  -> 400 BadRequest
 *   - *_ENTITY_NOT_FOUND  -> 404 NotFound
 *   - *_FORBIDDEN         -> 403 Forbidden
 *   - *_ALREADY_EXISTS    -> 409 Conflict
 *   - *_INTERNAL          -> 500 InternalServerError
 *   - *_UNRECOGNIZED      -> 502 BadGateway
 *   - default             -> 400 BadRequest
 */
export const getCustomRoleServiceError = (error: {
  message?: string;
  code: CustomRoleServiceErrorCode;
}) => {
  if (error.code === CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT) {
    return new BadRequestException(
      error.message || 'Invalid custom role argument',
    );
  }
  if (error.code === CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND) {
    return new NotFoundException(error.message || 'Custom role not found');
  }
  if (error.code === CustomRoleServiceErrorCode.ROLE_FORBIDDEN) {
    return new ForbiddenException(
      error.message || 'Permission denied for custom role operation',
    );
  }
  if (error.code === CustomRoleServiceErrorCode.ROLE_ALREADY_EXISTS) {
    return new ConflictException(error.message || 'Custom role already exists');
  }
  if (error.code === CustomRoleServiceErrorCode.ROLE_INTERNAL) {
    return new InternalServerErrorException(
      error.message || 'Internal custom role service error',
    );
  }
  if (error.code === CustomRoleServiceErrorCode.ROLE_UNRECOGNIZED) {
    return new BadGatewayException(
      error.message || 'Unrecognized custom role service error',
    );
  }
  return new BadRequestException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
};
