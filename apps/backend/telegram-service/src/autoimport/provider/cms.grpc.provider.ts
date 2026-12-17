import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { parseGRPCResponse } from '@kvads/common-module';
import {
  AutoImportTelegramMessagesRequest,
  AutoImportTelegramMessagesResponse,
  PUBLICATION_SERVICE_NAME,
  PublicationServiceClient,
  SyncTelegramPostMessagesRequest,
  SyncTelegramPostMessagesResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import { wrapGrpcServiceWithMetadata } from '../../common/utils/grpc-metadata';

/**
 * Client of the cms-service publication API.
 *
 * The auto-import is the only place where telegram-service calls
 * cms-service: a new message of a channel produces a publication there and
 * an edit of a message produces the next version of its content.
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

  /**
   * Asks cms-service for the next version of the content of the publication
   * that belongs to the given telegram post.
   *
   * Nothing is deleted in cms-service: the edited message gets the next
   * generation of its content and the deleted one is not linked into the new
   * version.
   */
  async syncTelegramPostMessages(
    request: SyncTelegramPostMessagesRequest,
  ): Promise<SyncTelegramPostMessagesResponse> {
    return await parseGRPCResponse(
      this.publicationService.syncTelegramPostMessages(request),
    );
  }
}
