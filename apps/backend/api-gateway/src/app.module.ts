import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
// import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { join } from 'path';
import {
  AuthModule,
  HealthModule,
  PublicationModule,
  TelegramModule,
  config,
} from './';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      include: [TelegramModule],
      playground: process.env.NODE_ENV?.startsWith('dev'),
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      // plugins: [ApolloServerPluginLandingPageLocalDefault()],
    }),
    HealthModule,
    AuthModule,
    TelegramModule,
    PublicationModule,
  ],
})
export class AppModule {}
