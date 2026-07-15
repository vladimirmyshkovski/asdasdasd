import { Global, Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '../../common/options';

/**
 * Exposes the auth-service Organization gRPC client at the root scope so
 * PermissionGuard (used via `@UseGuards(PermissionGuard)` across the
 * api-gateway's auth and CMS modules) can resolve its
 * `ORGANIZATION_SERVICE_NAME` injection without each module having to
 * register the client locally.
 *
 * Marked @Global() so the registration propagates to the root scope
 * (NestJS's APP_INTERCEPTOR/APP_GUARD providers instantiate their deps
 * from the root scope, not from any per-feature module).
 *
 * Without this, PermissionGuard fails at boot with
 *   `UnknownDependenciesException: Nest can't resolve dependencies of
 *    the PermissionGuard (?, Reflector). Please make sure that the
 *    argument "OrganizationService" at index [0] is available ...`
 */
@Global()
@Module({
  imports: [ClientsModule.register([ORGANIZATION_SERVICE_CLIENT_OPTIONS])],
})
export class AuthGrpcClientsModule {}
