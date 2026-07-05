import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { AuthModule, HealthModule, TelegramModule, config } from './';
import { MediaModule } from './media/media.module';
import { CmsModule } from './cms/cms.module';
import { ApikeyModule } from './auth/apikey/apikey.module';
import { GraphQLFormattedError } from 'graphql';
import { PaymentModule } from './payment';
import { BillingModule } from './billing';
import { PostHogModule } from '@kvads/posthog-module';
import { SentryModule } from '@kvads/sentry-module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { HttpMetricsInterceptor, MetricsModule } from './common/prometheus';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    PostHogModule.forRoot({
      apiKey: process.env.POSTHOG_API_KEY ?? '',
      host: process.env.POSTHOG_HOST ?? 'https://us.i.posthog.com',
    }),
    SentryModule.forRoot({}),
    CmsModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      include: [
        CmsModule,
        MediaModule,
        TelegramModule,
        PaymentModule,
        BillingModule,
        ApikeyModule,
      ],
      playground: process.env.NODE_ENV?.startsWith('dev'),
      autoSchemaFile: true,
      sortSchema: true,
      installSubscriptionHandlers: true,
      formatError: (formattedError: GraphQLFormattedError, _error) => {
        const exception = formattedError?.extensions?.exception as {
          response?: { message?: string };
        };
        const message = exception?.response?.message || formattedError?.message;
        const graphQLFormattedError: GraphQLFormattedError = {
          message,
        };
        return graphQLFormattedError;
      },
    }),
    MediaModule,
    TelegramModule,
    PaymentModule,
    BillingModule,
    HealthModule,
    MetricsModule,
    // Global rate limit: 100 requests per minute per IP. Per-endpoint
    // overrides via @Throttle({...}) decorator (e.g. on auth endpoints
    // where we want stricter limits: 10/hour for sensitive ops).
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 100,
      },
    ]),
  ],
  providers: [
    // Global rate-limit guard — applied to every HTTP request unless
    // individually skipped via @SkipThrottle({...}).
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Global metrics interceptor — records HTTP request count +
    // duration into the Prometheus /metrics endpoint.
    { provide: APP_INTERCEPTOR, useClass: HttpMetricsInterceptor },
  ],
})
export class AppModule {}
