import { Injectable } from '@nestjs/common';
import { edgedbClient } from '../clients/db.client';
import type {
  CreateContentArgs,
  CreateContentReturns,
  CreateMessageContentArgs,
  CreateMessageContentReturns,
  GetContentByIdArgs,
  GetContentByIdReturns,
  GetMessageContentByContentIdArgs,
  GetMessageContentByContentIdReturns,
  IsContentDeletedByIdArgs,
  IsContentDeletedByIdReturns,
  SwitchIsDeletedContentByIdArgs,
  SwitchIsDeletedContentByIdReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
  UpdateMessageContentByIdArgs,
  UpdateMessageContentByIdReturns,
} from '../../../edgeql/queries';
import {
  createContent,
  getContentById,
  updateContentById,
  isContentDeletedById,
  switchIsDeletedContentById,
  createMessageContent,
  getMessageContentByContentId,
  updateMessageContentById,
} from '../../../edgeql/queries';
import { ContentProvider } from '../types';

@Injectable()
export class ContentDatabaseProvider implements ContentProvider {
  async createMessageContent(
    input: CreateMessageContentArgs,
  ): Promise<CreateMessageContentReturns> {
    return await createMessageContent(edgedbClient, input);
  }

  async createContent(input: CreateContentArgs): Promise<CreateContentReturns> {
    const resp = await createContent(edgedbClient, { ...input, raw: {} });
    const messageConten = input.raw as any;
    for (const file of messageConten.files) {
      await this.createMessageContent({
        contentId: resp.id,
        text: file.text,
        url: file.url,
      });
    }

    return resp;
  }

  async updateMessageContentById(
    input: UpdateMessageContentByIdArgs,
  ): Promise<UpdateMessageContentByIdReturns> {
    return await updateMessageContentById(edgedbClient, input);
  }

  async updateContentById(
    input: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns> {
    await updateContentById(edgedbClient, { ...input, raw: {} });
    const messages = await this.getMessageContentByContentId({
      contentId: input.id,
    });
    const messageContent = input.raw as any;
    for (const message of messages) {
      const currentMessageContent = messageContent.files.filter(
        (mc: any) => mc.id == message.id,
      )[0];
      await this.updateMessageContentById({
        id: message.id,
        contentId: input.id,
        text: currentMessageContent.text,
        url: currentMessageContent.url,
      });
    }

    return await updateContentById(edgedbClient, input);
  }

  async getContentById(
    input: GetContentByIdArgs,
  ): Promise<GetContentByIdReturns> {
    return await getContentById(edgedbClient, input);
  }

  async getMessageContentByContentId(
    input: GetMessageContentByContentIdArgs,
  ): Promise<GetMessageContentByContentIdReturns> {
    return await getMessageContentByContentId(edgedbClient, input);
  }

  async switchIsDeletedContentById(
    input: SwitchIsDeletedContentByIdArgs,
  ): Promise<SwitchIsDeletedContentByIdReturns> {
    return await switchIsDeletedContentById(
      edgedbClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async isContentDeletedById(
    input: IsContentDeletedByIdArgs,
  ): Promise<IsContentDeletedByIdReturns> {
    return await isContentDeletedById(
      edgedbClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }
}
