import { Injectable } from '@nestjs/common';
import { BaseTelegramChannelService } from './base.service';
import {
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  TelegramChannelServiceErrorCode,
} from 'libs/proto/dist/target/telegram/channel.pb';
import {
  CreateTelegramPostRequestDto,
  CreateTelegramPostSuccessResponseDto,
  GetTelegramPostByIdSuccessResponseDto,
  TelegramPostService,
} from '../../post';
import { MessageTelegramChannelService } from './message.service';
import { UpdatePostByIdRequestDto, UpdatePostByIdResponseDto } from '../dto';
import { ChannelTelegramChannelService } from './channel.service';

@Injectable()
export class PostTelegramChannelService {
  constructor(
    readonly baseService: BaseTelegramChannelService,
    readonly channelService: ChannelTelegramChannelService,
    readonly messageService: MessageTelegramChannelService,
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
      const post = await this.getTelegramPostById({
        id: request.postId,
      });

      const messageIds: number[] = post.messages.map((msg) => Number(msg.tgId));

      const resp = await this.messageService.deleteMessagesFromChannelByAppId({
        channelId: post.channel,
        messageIds,
      });
      const deletedPostId = await this.deletePostInfo(request.postId);
      console.log('Post deleted: ', deletedPostId);

      if (resp.success) {
        return {
          success: {
            deletedMessagesAmount: resp.success?.deletedAmount,
          },
        };
      } else {
        if (resp.error) return { error: resp.error };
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
      const diff = oldContent.calcDiff(newContent);
      await this.baseService.client.connect(client);
      await this.messageService.deleteMessagesFromChannelByAppId({
        channelId: post.channel,
        messageIds: diff.deletedFiles.map((file) => Number(file.id)),
      });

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

      for (const file of diff.mutatedFiles) {
        post.messages.map((x) => {
          if (x.messageContentId == file.prev) {
            x.messageContentId = file.id;
          }
        });
      }

      await this.postService.updateTelegramPostById({
        id: input.postId,
        url: post.url,
        channel: post.channel,
        raw: '{}',
        messages: post.messages,
      });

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
