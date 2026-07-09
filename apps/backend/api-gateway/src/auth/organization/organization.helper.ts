import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { OrganizationServiceErrorCode } from '@proto/auth/organization.pb';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

/**
 * Map an OrganizationService gRPC error code to the appropriate NestJS HTTP exception.
 *
 * Mapping follows the HTTP Status Mapping Convention:
 *   - INVALID_ARGUMENT      -> 400 BadRequest
 *   - *_NOT_FOUND           -> 404 NotFound
 *   - PERMISSION_DENIED     -> 403 Forbidden
 *   - ALREADY_EXISTS        -> 409 Conflict
 *   - INVITATION_EXPIRED    -> 410 Gone
 *   - INTERNAL              -> 500 InternalServerError
 *   - UNRECOGNIZED          -> 502 BadGateway
 *   - QUOTA_EXCEEDED        -> 402 Payment Required (plan upgrade needed)
 *   - TRANSFER_REQUIRED     -> 409 Conflict (Owner must transfer ownership)
 *   - default               -> 400 BadRequest
 */
export const getOrganizationServiceError = (error: {
  message?: string;
  code: OrganizationServiceErrorCode;
}): HttpException => {
  if (error.code === OrganizationServiceErrorCode.INVALID_ARGUMENT) {
    return new BadRequestException(
      error.message || 'Invalid organization argument',
    );
  }
  if (error.code === OrganizationServiceErrorCode.ORG_NOT_FOUND) {
    return new NotFoundException(error.message || 'Organization not found');
  }
  if (error.code === OrganizationServiceErrorCode.PERMISSION_DENIED) {
    return new ForbiddenException(
      error.message || 'Permission denied for organization operation',
    );
  }
  if (error.code === OrganizationServiceErrorCode.INTERNAL) {
    return new InternalServerErrorException(
      error.message || 'Internal organization service error',
    );
  }
  if (error.code === OrganizationServiceErrorCode.UNRECOGNIZED) {
    return new BadGatewayException(
      error.message || 'Unrecognized organization service error',
    );
  }
  if (error.code === OrganizationServiceErrorCode.TEAM_NOT_FOUND) {
    return new NotFoundException(error.message || 'Team not found');
  }
  if (error.code === OrganizationServiceErrorCode.MEMBER_NOT_FOUND) {
    return new NotFoundException(error.message || 'Member not found');
  }
  if (error.code === OrganizationServiceErrorCode.ROLE_NOT_FOUND) {
    return new NotFoundException(error.message || 'Role not found');
  }
  if (error.code === OrganizationServiceErrorCode.INVITATION_NOT_FOUND) {
    return new NotFoundException(error.message || 'Invitation not found');
  }
  if (error.code === OrganizationServiceErrorCode.INVITATION_EXPIRED) {
    return new GoneException(error.message || 'Invitation expired');
  }
  if (error.code === OrganizationServiceErrorCode.ALREADY_EXISTS) {
    return new ConflictException(
      error.message || 'Organization already exists',
    );
  }
  if (error.code === OrganizationServiceErrorCode.QUOTA_EXCEEDED) {
    return new HttpException(
      {
        statusCode: HttpStatus.PAYMENT_REQUIRED,
        message: error.message || 'Plan quota exceeded',
        error: 'QuotaExceeded',
      },
      HttpStatus.PAYMENT_REQUIRED,
    );
  }
  if (error.code === OrganizationServiceErrorCode.TRANSFER_REQUIRED) {
    return new UnprocessableEntityException(
      error.message || 'Transfer ownership before leaving',
    );
  }
  return new BadRequestException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
};
