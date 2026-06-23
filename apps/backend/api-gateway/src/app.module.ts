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
  ],
})
export class AppModule {}
