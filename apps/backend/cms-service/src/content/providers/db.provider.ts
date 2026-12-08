import { Injectable } from '@nestjs/common';
import { gelClient } from '../clients/db.client';
import type { Executor } from 'gel';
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
  LinkMessageContentArgs,
  LinkMessageContentReturns,
  SwitchIsDeletedContentByIdArgs,
  SwitchIsDeletedContentByIdReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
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
  linkMessageContent,
} from '../../../edgeql/queries';
import { ContentProvider } from '../types';

@Injectable()
export class ContentDatabaseProvider implements ContentProvider {
  /**
   * Every write runs inside an explicit Gel transaction: a content version
   * is composed of several statements (create version + attach every
   * message + close the chain) and must not be left half-written.
   */
  async transaction<T>(action: (executor: Executor) => Promise<T>): Promise<T> {
    return await gelClient.transaction(async (tx) => await action(tx));
  }

  async createMessageContent(
    input: CreateMessageContentArgs,
    executor: Executor = gelClient,
  ): Promise<CreateMessageContentReturns> {
    return await createMessageContent(executor, input);
  }

  async linkMessageContent(
    input: LinkMessageContentArgs,
    executor: Executor = gelClient,
  ): Promise<LinkMessageContentReturns> {
    return await linkMessageContent(executor, input);
  }

  async createContent(
    input: CreateContentArgs,
    executor: Executor = gelClient,
  ): Promise<CreateContentReturns> {
    return await createContent(executor, { ...input, raw: {} });
  }

  async updateContentById(
    input: UpdateContentByIdArgs,
    executor: Executor = gelClient,
  ): Promise<UpdateContentByIdReturns> {
    return await updateContentById(executor, input);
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
