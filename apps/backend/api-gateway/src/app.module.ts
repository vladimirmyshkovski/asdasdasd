import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { AuthModule, HealthModule, PublicationModule, config } from './';
import { TelegramAppModule } from './telegram';
import { TelegramChannelModule } from './telegram/channel/channel.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      include: [TelegramAppModule, TelegramChannelModule],
      playground: true, // process.env.NODE_ENV?.startsWith('dev'),
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      installSubscriptionHandlers: true,
    }),
    HealthModule,
    AuthModule,
    TelegramAppModule,
    TelegramChannelModule,
    PublicationModule,
  ],
})
export class AppModule {}
