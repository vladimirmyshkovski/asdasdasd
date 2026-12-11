import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { parseGRPCResponse } from '@kvads/common-module';
import {
  AutoImportTelegramMessagesRequest,
  AutoImportTelegramMessagesResponse,
  PUBLICATION_SERVICE_NAME,
  PublicationServiceClient,
} from '@kvads/proto/target/cms/publication/publication.pb';
import { wrapGrpcServiceWithMetadata } from '../../common/utils/grpc-metadata';

/**
 * Client of the cms-service publication API.
 *
 * The auto-import is the only place where telegram-service calls
 * cms-service: a new message of a channel produces a publication there.
 */
@Injectable()
export class CmsPublicationGrpcProvider implements OnModuleInit {
  private publicationService: PublicationServiceClient;

  constructor(
    @Inject(PUBLICATION_SERVICE_NAME) private cmsClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.publicationService = wrapGrpcServiceWithMetadata(
      this.cmsClient.getService<PublicationServiceClient>(
        PUBLICATION_SERVICE_NAME,
      ),
    );
  }

  /**
   * Creates a publication for the given telegram messages. The call is
   * idempotent: when the messages were imported before, cms-service returns
   * the existing publication with `alreadyImported = true`.
   */
  async autoImportTelegramMessages(
    request: AutoImportTelegramMessagesRequest,
  ): Promise<AutoImportTelegramMessagesResponse> {
    return await parseGRPCResponse(
      this.publicationService.autoImportTelegramMessages(request),
    );
  }
}
