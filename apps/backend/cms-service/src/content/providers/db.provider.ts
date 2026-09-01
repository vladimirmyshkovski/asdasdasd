import { Injectable } from '@nestjs/common';
import { gelClient } from '../clients/db.client';
import type {
  CreateContentArgs,
  CreateContentReturns,
  CreateMessageContentArgs,
  CreateMessageContentReturns,
  GetContentByIdArgs,
  GetContentByIdReturns,
  GetContentsArgs,
  GetContentsReturns,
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
  getContents,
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
    return await createMessageContent(gelClient, input);
  }

  async createContent(input: CreateContentArgs): Promise<CreateContentReturns> {
    return await createContent(gelClient, { ...input, raw: {} });
  }

  async updateMessageContentById(
    input: UpdateMessageContentByIdArgs,
  ): Promise<UpdateMessageContentByIdReturns> {
    return await updateMessageContentById(gelClient, input);
  }

  async updateContentById(
    input: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns> {
    return await updateContentById(gelClient, input);
  }

  async getContentById(
    input: GetContentByIdArgs,
  ): Promise<GetContentByIdReturns> {
    return await getContentById(
      gelClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async getContents(input: GetContentsArgs): Promise<GetContentsReturns> {
    try {
      return await getContents(
        gelClient.withGlobals({
          'base::enableSoftDeliting': false,
        }),
        input,
      );
    } catch {
      return [];
    }
  }

  async getMessageContentByContentId(
    input: GetMessageContentByContentIdArgs,
  ): Promise<GetMessageContentByContentIdReturns> {
    return await getMessageContentByContentId(
      gelClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async switchIsDeletedContentById(
    input: SwitchIsDeletedContentByIdArgs,
  ): Promise<SwitchIsDeletedContentByIdReturns> {
    return await switchIsDeletedContentById(
      gelClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async isContentDeletedById(
    input: IsContentDeletedByIdArgs,
  ): Promise<IsContentDeletedByIdReturns> {
    return await isContentDeletedById(
      gelClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }
}
