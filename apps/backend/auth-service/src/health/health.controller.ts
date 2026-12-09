import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

/**
 * Minimal grpc.health.v1.Health implementation for k8s/probe support.
 * `Check` always reports SERVING once the Nest app is listening; the
 * gRPC server itself is the liveness signal.
 */
@Controller()
export class HealthController {
  @GrpcMethod('Health', 'Check')
  check(): { status: number } {
    return { status: 1 }; // SERVING
  }
}
