import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { TeamServiceErrorCode } from '@proto/auth/team.pb';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

/**
 * Map a TeamService gRPC error code to the appropriate NestJS HTTP exception.
 *
 * Mapping follows the HTTP Status Mapping Convention defined in
 * `.omo/notepads/auth-rest-controllers/learnings.md`:
 *   - TEAM_INVALID_ARGUMENT  -> 400 BadRequest
 *   - TEAM_ENTITY_NOT_FOUND  -> 404 NotFound
 *   - TEAM_FORBIDDEN         -> 403 Forbidden
 *   - TEAM_ALREADY_EXISTS    -> 409 Conflict
 *   - TEAM_INTERNAL          -> 500 InternalServerError
 *   - TEAM_UNRECOGNIZED      -> 502 BadGateway
 *   - default                -> 400 BadRequest
 */
export const getTeamServiceError = (error: {
  message?: string;
  code: TeamServiceErrorCode;
}): HttpException => {
  if (error.code === TeamServiceErrorCode.TEAM_INVALID_ARGUMENT) {
    return new BadRequestException(error.message || 'Invalid team argument');
  }
  if (error.code === TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND) {
    return new NotFoundException(error.message || 'Team not found');
  }
  if (error.code === TeamServiceErrorCode.TEAM_FORBIDDEN) {
    return new ForbiddenException(
      error.message || 'Permission denied for team operation',
    );
  }
  if (error.code === TeamServiceErrorCode.TEAM_ALREADY_EXISTS) {
    return new ConflictException(error.message || 'Team already exists');
  }
  if (error.code === TeamServiceErrorCode.TEAM_INTERNAL) {
    return new InternalServerErrorException(
      error.message || 'Internal team service error',
    );
  }
  if (error.code === TeamServiceErrorCode.TEAM_UNRECOGNIZED) {
    return new BadGatewayException(
      error.message || 'Unrecognized team service error',
    );
  }
  return new BadRequestException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
};
