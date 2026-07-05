import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { MemberServiceErrorCode } from '@proto/auth/member.pb';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

/**
 * Map a MemberService gRPC error code to the appropriate NestJS HTTP exception.
 *
 * Mapping follows the HTTP Status Mapping Convention defined in
 * `.omo/notepads/auth-rest-controllers/learnings.md`:
 *   - MEMBER_INVALID_ARGUMENT  -> 400 BadRequest
 *   - MEMBER_ENTITY_NOT_FOUND  -> 404 NotFound
 *   - MEMBER_FORBIDDEN         -> 403 Forbidden
 *   - MEMBER_ALREADY_EXISTS    -> 409 Conflict
 *   - MEMBER_INTERNAL          -> 500 InternalServerError
 *   - MEMBER_UNRECOGNIZED      -> 502 BadGateway
 *   - default                  -> 400 BadRequest
 */
export const getMemberServiceError = (error: {
  message?: string;
  code: MemberServiceErrorCode;
}) => {
  if (error.code === MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT) {
    return new BadRequestException(error.message || 'Invalid member argument');
  }
  if (error.code === MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND) {
    return new NotFoundException(error.message || 'Member not found');
  }
  if (error.code === MemberServiceErrorCode.MEMBER_FORBIDDEN) {
    return new ForbiddenException(
      error.message || 'Permission denied for member operation',
    );
  }
  if (error.code === MemberServiceErrorCode.MEMBER_ALREADY_EXISTS) {
    return new ConflictException(error.message || 'Member already exists');
  }
  if (error.code === MemberServiceErrorCode.MEMBER_INTERNAL) {
    return new InternalServerErrorException(
      error.message || 'Internal member service error',
    );
  }
  if (error.code === MemberServiceErrorCode.MEMBER_UNRECOGNIZED) {
    return new BadGatewayException(
      error.message || 'Unrecognized member service error',
    );
  }
  return new BadRequestException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
};
