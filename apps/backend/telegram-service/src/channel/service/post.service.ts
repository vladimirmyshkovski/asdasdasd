import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import {
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';
import { rpcError } from '../../common/rpc-error';

import {
  CreateTelegramPostRequestDto,
  CreateTelegramPostSuccessResponseDto,
  GetTelegramPostByIdSuccessResponseDto,
  TelegramMessageByPostOutputDto,
  TelegramPostService,
} from '../../post';
import {
  ContentDiff,
  FileDto,
  UpdatePostByIdRequestDto,
  UpdatePostByIdResponseDto,
} from '../dto';

import { BaseTelegramChannelService } from './base.service';
import { ChannelTelegramChannelService } from './channel.service';
import { MessageTelegramChannelService } from './message.service';
import { ContentComparor } from '../comparors/ContentComparor';

@Injectable()
export class PostTelegramChannelService {
  @Inject(forwardRef(() => MessageTelegramChannelService))
  readonly messageService: MessageTelegramChannelService;

  constructor(
    readonly baseService: BaseTelegramChannelService,
    readonly channelService: ChannelTelegramChannelService,
    readonly postService: TelegramPostService,
  ) {}

  async createTelegramPost({
    channel,
    url,
    raw,
    organizationId,
  }: CreateTelegramPostRequestDto): Promise<CreateTelegramPostSuccessResponseDto> {
    const { success, error } = await this.postService.createTelegramPost({
      channel,
      url,
      raw,
      organizationId,
    });
    if (!success) {
      throw rpcError(error?.message || 'UNRECOGNIZED');
    }
    return success;
  }

  async getTelegramPostById(request: {
    id: string;
    organizationId?: string;
  }): Promise<GetTelegramPostByIdSuccessResponseDto> {
    const { id, organizationId } = request;
    const { success, error } = await this.postService.getTelegramPostById({
      id,
      organizationId,
    });

    if (!success) {
      throw rpcError(
        error?.message || 'TELEGRAM_POST_DOES_NOT_EXIST',
        status.NOT_FOUND,
      );
    }

    return success;
  }

  async deletePostById(
    request: DeletePostByIdRequest,
  ): Promise<DeletePostByIdResponse> {
    try {
      const { postId } = request;
      const post = await this.getTelegramPostById({
        id: postId,
      });

      const messageIds: number[] = post.messages.map((msg) => Number(msg.tgId));

      const { success, error } =
        await this.messageService.deleteMessagesFromChannelByAppId({
          channelId: post.channel,
          messageIds,
        });
      await this.deletePostInfo(postId, post.organizationId);

      if (success) {
        return {
          success: {
            deletedMessagesAmount: success.deletedAmount,
          },
        };
      } else {
        if (error) return { error };
        else
          return {
            error: {
              code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
              message: 'UNRECOGNIZED',
            },
          };
      }
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    }
  }

  private async deletePostInfo(
    id: string,
    organizationId: string,
  ): Promise<string> {
    const postId = await this.postService.deleteTelegramPostById({
      id,
      organizationId,
    });
    if (!postId.success) {
      throw rpcError(postId.error?.message || 'UNRECOGNIZED');
    }
    return postId.success.id;
  }

  async deleteMessagesFromPost(
    post: GetTelegramPostByIdSuccessResponseDto,
    diff: ContentDiff,
  ): Promise<string[]> {
    const deletedFileTgMsgs: TelegramMessageByPostOutputDto[] = [];
    for (const file of diff.deletedFiles) {
      const deletedFileTgId = post.messages.find(
        (x) => x.messageContentId == file.id,
      );
      if (deletedFileTgId) deletedFileTgMsgs.push(deletedFileTgId);
    }

    await this.messageService.deleteMessagesFromChannelByAppId({
      channelId: post.channel,
      messageIds: deletedFileTgMsgs.map((x) => Number(x.tgId)),
    });

    const deleteMessagesIds: string[] = [];

    for (const file of deletedFileTgMsgs) {
      deleteMessagesIds.push(file.id);
      const index = post.messages.indexOf(file);
      if (index > -1) {
        post.messages.splice(index, 1);
      }
    }

    return deleteMessagesIds;
  }

  async editMessagesInTgPost(
    diff: ContentDiff,
    post: GetTelegramPostByIdSuccessResponseDto,
    newFiles: FileDto[],
  ) {
    for (const file of diff.mutatedFiles) {
      const newFile = newFiles.find((newFile) => newFile.id == file.id);
      await this.messageService.editMessageInChannelsByAppId({
        channelId: post.channel,
        messageId: Number(
          post.messages.filter((x) => {
            if (x.messageContentId == file.prev) {
              return x;
            }
          })[0].tgId,
        ),
        newMessage: file.text,
        newFileMetadata: newFile ? newFile.fileMetadata : undefined,
      });
    }
  }

  async updateMessagesInDbPost(
    postId: string,
    diff: ContentDiff,
    post: GetTelegramPostByIdSuccessResponseDto,
    organizationId: string,
  ) {
    if (diff.mutatedFiles.length > 0) {
      for (const file of diff.mutatedFiles) {
        post.messages.map((x) => {
          if (x.messageContentId == file.prev) {
            x.messageContentId = file.id;
          }
        });
      }

      await this.postService.updateTelegramPostById({
        id: postId,
        url: post.url,
        channel: post.channel,
        raw: '{}',
        messages: post.messages,
        organizationId,
      });
    }
  }

  async updatePostById(
    input: UpdatePostByIdRequestDto,
  ): Promise<UpdatePostByIdResponseDto> {
    const { oldContent, newContent, postId } = input;
    if (!oldContent || !newContent)
      return {
        error: {
          code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          message: 'CONTENT_UNDEFINED',
        },
      };

    const post = await this.getTelegramPostById({
      id: postId,
      organizationId: input.organizationId,
    });

    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: post.channel,
      organizationId: input.organizationId,
    });
    if (!channel) return { error };

    const { client } = channel;
    try {
      const diff = ContentComparor.calcDiff(oldContent, newContent);
      // Telegram does not allow extending an album that was already
      // published, so the update is rejected before anything is changed.
      if (diff.addedFiles.length > 0) {
        return {
          error: {
            code: TelegramChannelServiceErrorCode.CAN_NOT_ADD_FILE_WHILE_EDITING,
            message: 'CAN_NOT_ADD_MESSAGES_TO_PUBLISHED_POST',
          },
        };
      }
      const newFiles = await this.baseService.helper.groupMessages(
        newContent.files,
      );
      await this.baseService.clientProvider.connect(client.apiId);

      const deleteMessagesIds = await this.deleteMessagesFromPost(post, diff);
      await this.editMessagesInTgPost(diff, post, newFiles);

      if (post.messages.length > 0) {
        await this.postService.deleteTelegramMessagesById(
          deleteMessagesIds,
          input.organizationId,
        );
      } else {
        await this.postService.deleteTelegramPostById({
          id: postId,
          organizationId: input.organizationId,
        });
      }

      await this.updateMessagesInDbPost(
        input.postId,
        diff,
        post,
        input.organizationId,
      );
      return {
        success: { postId },
      };
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    }
  }
}
