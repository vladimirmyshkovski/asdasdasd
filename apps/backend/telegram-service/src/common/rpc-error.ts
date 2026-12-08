import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';

/**
 * Structured gRPC error for handler paths. `Error.message` is set too, so
 * internal callers that catch and re-wrap into a response envelope keep the
 * text instead of an empty string.
 */
export function rpcError(
  message: string,
  code: number = status.INTERNAL,
): RpcException {
  const error = new RpcException({ code, message });
  error.message = message;
  return error;
}
