import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';

/**
 * Structured gRPC error for infrastructure failure paths. `Error.message` is
 * set too, so internal callers that catch and re-wrap into a response envelope
 * keep the text instead of an empty string.
 *
 * Business failures keep the documented envelope convention
 * (`docs/AGENT_IMPLEMENTATION_GUIDE.md` → REST Response Convention); only
 * failures that the client cannot act on (DB down, unexpected crash) are
 * raised as gRPC statuses.
 */
export function rpcError(
  message: string,
  code: number = status.INTERNAL,
): RpcException {
  const error = new RpcException({ code, message });
  error.message = message;
  return error;
}
