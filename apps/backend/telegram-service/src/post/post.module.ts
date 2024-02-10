//import { TGStatModule } from '@kvads/tgstat-module/lib';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { Module } from '@nestjs/common';
import { TelegramPostController } from './post.controller';
import { TelegramPostService } from './post.service';
import { edgedbClient as client } from './client';
import { TelegramPostDatabaseProvider } from './provider';

@Module({
  imports: [
    //TGStatModule,
    EdgeDBModule.register(client),
    /*
    ClientsModule.register([
      {
        name: MESSAGE_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          url: 'message-service:1236',
          package: MESSAGE_PACKAGE_NAME,
          protoPath: join('node_modules/@kvads/proto/proto/message.proto'),
        },
      },
    ]),
    */
  ],
  controllers: [TelegramPostController],
  providers: [TelegramPostService, TelegramPostDatabaseProvider],
  exports: [TelegramPostService, TelegramPostDatabaseProvider],
})
export class TelegramPostModule {}
