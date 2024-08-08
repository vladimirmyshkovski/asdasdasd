import { join } from 'path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { AuthModule, HealthModule, TelegramModule, config } from './';
import { MediaModule } from './media/media.module';
import { CmsModule } from './cms/cms.module';
import { GraphQLFormattedError } from 'graphql';
import { PaymentModule } from './payment';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    CmsModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      include: [CmsModule, MediaModule, TelegramModule],
      playground: process.env.NODE_ENV?.startsWith('dev'),
      /*
        ? {
            settings: {
              'request.credentials': 'include', // Otherwise cookies won't be sent
            },
          }
        : false,
      */
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      installSubscriptionHandlers: true,
      formatError: (formattedError: GraphQLFormattedError, error) => {
        console.log('formattedError in formatError', formattedError.message);
        console.log('error in formatError', error);
        const exception = formattedError?.extensions?.exception as {
          response?: { message?: string };
        };
        const message = exception?.response?.message || formattedError?.message;
        console.log('message', message);
        const graphQLFormattedError: GraphQLFormattedError = {
          message,
        };
        return graphQLFormattedError;
      },
    }),
    MediaModule,
    TelegramModule,
    PaymentModule,
    HealthModule,
  ],
})
export class AppModule {}
