import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InvitationServiceErrorCode } from '@proto/auth/invitation.pb';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

export const getInvitationServiceError = (error: {
  message?: string;
  code: InvitationServiceErrorCode;
}): HttpException => {
  if (error.code === InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT) {
    return new BadRequestException(error.message || 'Invalid argument');
  }
  if (error.code === InvitationServiceErrorCode.INVITATION_ENTITY_NOT_FOUND) {
    return new NotFoundException(error.message || 'Invitation not found');
  }
  if (error.code === InvitationServiceErrorCode.INVITATION_FORBIDDEN) {
    return new ForbiddenException(error.message || 'Permission denied');
  }
  if (error.code === InvitationServiceErrorCode.INVITATION_ALREADY_EXISTS) {
    return new ConflictException(error.message || 'Invitation already exists');
  }
  if (error.code === InvitationServiceErrorCode.INVITATION_EXPIRED_STATUS) {
    return new GoneException(error.message || 'Invitation expired');
  }
  if (error.code === InvitationServiceErrorCode.INVITATION_ALREADY_ACCEPTED) {
    return new ConflictException(
      error.message || 'Invitation already accepted',
    );
  }
  if (error.code === InvitationServiceErrorCode.INVITATION_INTERNAL) {
    return new InternalServerErrorException(error.message || 'Internal error');
  }
  if (error.code === InvitationServiceErrorCode.INVITATION_UNRECOGNIZED) {
    return new BadGatewayException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
  }
  return new BadRequestException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
};
