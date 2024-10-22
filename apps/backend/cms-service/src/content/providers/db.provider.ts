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
    const messageContent = JSON.parse(String(input.raw)) as {
      prevId: string;
      files: { text: string; url: string }[];
    };
    for (let i = 0; i < messageContent.files.length; i++) {
      await this.createMessageContent({
        contentId: resp.id,
        prevId: messageContent.prevId,
        text: messageContent.files[i].text,
        url: messageContent.files[i].url,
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
