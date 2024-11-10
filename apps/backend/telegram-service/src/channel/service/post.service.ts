import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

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
  }: CreateTelegramPostRequestDto): Promise<CreateTelegramPostSuccessResponseDto> {
    const { success, error } = await this.postService.createTelegramPost({
      channel,
      url,
      raw,
    });
    if (!success) {
      if (error) throw new Error(error.message);
      else throw new Error('UNRECOGNIZED');
    }
    return success;
  }

  async getTelegramPostById(request: {
    id: string;
  }): Promise<GetTelegramPostByIdSuccessResponseDto> {
    const { id } = request;
    const { success, error } = await this.postService.getTelegramPostById({
      id,
    });

    if (!success) {
      if (!error) throw new Error('UNRECOGNIZED');
      throw new Error(error.message);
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
      await this.deletePostInfo(postId);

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

  private async deletePostInfo(id: string): Promise<string> {
    const postId = await this.postService.deleteTelegramPostById({
      id,
    });
    if (!postId.success) {
      if (postId.error) throw new Error(postId.error.message);
      else throw new Error('UNRECOGNIZED');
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
    });

    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: post.channel,
    });
    if (!channel) return { error };

    const { client } = channel;
    try {
      const newFiles = await this.baseService.helper.groupMessages(
        newContent.files,
      );
      const diff = ContentComparor.calcDiff(oldContent, newContent);
      await this.baseService.client.connect(client);

      const deleteMessagesIds = await this.deleteMessagesFromPost(post, diff);
      await this.editMessagesInTgPost(diff, post, newFiles);

      if (post.messages.length > 0) {
        await this.postService.deleteTelegramMessagesById(deleteMessagesIds);
      } else {
        await this.postService.deleteTelegramPostById({ id: postId });
      }

      await this.updateMessagesInDbPost(input.postId, diff, post);
      return {
        success: { postId },
      };
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.baseService.client.disconnect(client);
    }
  }
}
