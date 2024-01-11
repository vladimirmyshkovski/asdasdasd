//import { TGStatModule } from '@kvads/tgstat-module/lib';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { Module } from '@nestjs/common';
import { PostController } from './post.controller';
import { PostService } from './post.service';
import { edgedbClient as client } from './clients';
import { PostDatabaseProvider } from './providers/db.provider';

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
  controllers: [PostController],
  providers: [PostService, PostDatabaseProvider],
  exports: [PostService, PostDatabaseProvider],
})
export class PostModule {}
