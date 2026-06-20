import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable, throwError } from "rxjs";
import { catchError, tap } from "rxjs/operators";
import { PostHog } from "posthog-node";
import { POSTHOG_TOKEN } from "./posthog.constants";

@Injectable()
export class PostHogInterceptor implements NestInterceptor {
  constructor(@Inject(POSTHOG_TOKEN) private readonly client: PostHog) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const meta = this.extractMeta(context);

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - start;
        this.capture({ ...meta, duration, status: "success" });
      }),
      catchError((err: unknown) => {
        const duration = Date.now() - start;
        this.capture({
          ...meta,
          duration,
          status: "error",
          error: err instanceof Error ? err.message : String(err),
        });
        return throwError(() => err);
      }),
    );
  }

  private extractMeta(context: ExecutionContext) {
    const controller = context.getClass()?.name ?? "UnknownController";
    const handler = context.getHandler()?.name ?? "unknownHandler";

    // gRPC microservices
    if (context.getType() === "rpc") {
      const rpcCtx = context.switchToRpc();
      const data = rpcCtx.getData();
      const method =
        typeof data === "object" && data !== null && "method" in data
          ? String((data as Record<string, unknown>).method)
          : "rpc";
      return {
        distinctId: "backend",
        route: `${controller}.${handler}`,
        method,
      };
    }

    // HTTP / GraphQL
    const httpCtx = context.switchToHttp();
    const req = httpCtx.getRequest<Record<string, unknown>>();
    return {
      distinctId: "backend",
      route: `${controller}.${handler}`,
      method: String(req?.method ?? "UNKNOWN"),
      properties: { url: req?.url ?? req?.originalUrl ?? "unknown" },
    };
  }

  private capture(payload: {
    distinctId: string;
    route: string;
    method: string;
    duration: number;
    status: string;
    error?: string;
    properties?: Record<string, unknown>;
  }): void {
    if (!this.client) return;
    try {
      this.client.capture({
        distinctId: payload.distinctId,
        event: "$performance_event",
        properties: {
          // eslint-disable-next-line @typescript-eslint/naming-convention
          $performance_event_type: "network",
          route: payload.route,
          method: payload.method,
          // eslint-disable-next-line @typescript-eslint/naming-convention
          duration_ms: payload.duration,
          status: payload.status,
          error: payload.error,
          ...payload.properties,
        },
      });
    } catch {
      // must never crash the request pipeline
    }
  }
}
