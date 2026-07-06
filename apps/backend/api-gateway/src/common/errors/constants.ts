/**
 * Shared error constants used across all auth (and other) modules.
 *
 * Use these in `throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE)`
 * instead of hard-coding the literal — keeps log/error messages consistent.
 */

/** Fallback message when a service returns success=false and error=undefined. */
export const UNRECOGNIZED_ERROR_MESSAGE = 'Unrecognized error!';
