import { join } from 'path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { AuthModule, HealthModule, TelegramModule, config } from './';
import { MediaModule } from './media/media.module';
import { CmsModule } from './cms/cms.module';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    CmsModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      include: [CmsModule, MediaModule, TelegramModule],
      playground: process.env.NODE_ENV?.startsWith('dev'),
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      installSubscriptionHandlers: true,
    }),
    MediaModule,
    TelegramModule,
    HealthModule,
  ],
})
export class AppModule {}
