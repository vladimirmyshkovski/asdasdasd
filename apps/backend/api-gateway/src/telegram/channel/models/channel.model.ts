import {
  Field,
  HideField,
  ID,
  InputType,
  Int,
  ObjectType,
} from '@nestjs/graphql';
import { TelegramChannel } from '@proto/telegram/telegram.interfaces';
import { TelegramAppModel } from '../../app/models';
import {
  MessageOfChannel_MessageType,
  UpdateTelegramChannelByIdRequest,
} from '@proto/telegram/channel.pb';
import {
  GetChannelInfoSuccessResponse,
  ReactionEmoji,
  ReactionEmoji_ReactionTypes,
  ReactionFromMessage,
} from '@proto/telegram/channel.pb';

@ObjectType()
export class TelegramChannelInfoModel implements GetChannelInfoSuccessResponse {
  @Field(() => Boolean)
  blocked: boolean;

  @Field(() => Boolean)
  hiddenPrehistory: boolean;

  @Field(() => Boolean)
  antispam: boolean;

  @Field(() => Boolean)
  participantsHidden: boolean;

  @Field(() => String)
  about: string;

  @Field(() => Int)
  participantsCount: number;

  @Field(() => Int)
  adminsCount: number;

  @Field(() => Int)
  kickedCount: number;

  @Field(() => Int)
  bannedCount: number;

  @Field(() => Int, { nullable: true })
  onlineCount?: number | undefined;

  @Field(() => Int)
  unreadCount: number;

  @Field(() => Int, { nullable: true })
  pinnedMsgId?: number | undefined;

  @Field(() => Int, { nullable: true })
  linkedChatId?: number | undefined;
}

@ObjectType()
export class TelegramChannelModel implements TelegramChannel {
  @Field(() => ID)
  id: string;

  @Field(() => TelegramAppModel)
  app: TelegramAppModel;

  @Field(() => TelegramChannelModel)
  channel: TelegramChannelModel;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  accessHash: string;

  @HideField()
  raw: string;

  @Field(() => Boolean)
  selected: boolean;

  @Field(() => String)
  channelId: string;

  @Field(() => TelegramChannelInfoModel, { nullable: true })
  info?: TelegramChannelInfoModel;

  @Field(() => [MessagesHistoryModel], { nullable: true })
  history?: MessagesHistoryModel[];

  // @Field(() => [PublicationModel], { nullable: true })
  // publications?: PublicationModel[];
  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => Boolean)
  isDeleted: boolean;

  @Field(() => Boolean, { nullable: true })
  autoImportEnabled?: boolean;
}

@InputType()
export class CreateTelegramChannelsInput {
  @HideField()
  organizationId: string;

  @Field(() => [CreateTelegramChannelByIdInput])
  channels: CreateTelegramChannelByIdInput[];
}

@ObjectType()
export class CreateTelegramChannelsOutput {
  @Field(() => [CreateTelegramChannelByIdOutput])
  channels: CreateTelegramChannelByIdOutput[];
}

@ObjectType()
export class GetTelegramChannelsCountByAccountOutput {
  @Field(() => Int)
  count: number;
}

@InputType()
export class CreateTelegramChannelByIdInput {
  @Field(() => String)
  appId: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  title: string;

  @Field(() => String, { nullable: true })
  about?: string;

  @Field(() => Boolean)
  selected: false;

  @Field(() => String)
  accessHash: string;

  @Field(() => String)
  raw: string;

  @Field(() => String)
  channelId: string;
}

@ObjectType()
export class CreateTelegramChannelByIdOutput {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  username: string;
}

@InputType()
export class UpdateTelegramChannelByIdInput implements UpdateTelegramChannelByIdRequest {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  appId: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  accessHash: string;

  @Field(() => Boolean)
  active: boolean;

  @Field(() => String)
  raw: string;

  @Field(() => Boolean)
  selected: boolean;

  @Field(() => String)
  channelId: string;

  /** When absent the stored value is kept. */
  @Field(() => Boolean, { nullable: true })
  autoImportEnabled?: boolean;
}

@ObjectType()
export class MessagesHistoryModel {
  @Field(() => Int)
  id: number;

  @Field(() => String)
  type: MessageOfChannel_MessageType;

  @Field(() => String)
  text: string;

  @Field(() => [ReactionFromMessageModel], { nullable: true })
  reactions: ReactionFromMessageModel[];
}

@ObjectType()
export class ReactionEmojiModel implements ReactionEmoji {
  @Field(() => String)
  type: ReactionEmoji_ReactionTypes;

  @Field(() => String)
  emoji?: string | undefined;
}

@ObjectType()
export class ReactionFromMessageModel implements ReactionFromMessage {
  @Field(() => Int)
  count: number;

  @Field(() => ReactionEmojiModel, { nullable: true })
  reactionEmoji: ReactionEmojiModel | undefined;
}

@InputType()
export class DeleteTelegramChannelByIdInput {
  @Field(() => ID)
  id: string;
}

@ObjectType()
export class DeleteTelegramChannelByIdOutput {
  @Field(() => ID)
  id: string;
}

@InputType()
export class SetAdminedPublicChannelsInput {
  @Field(() => [AdminedPublicChannelInput])
  channels: AdminedPublicChannelInput[];
}

/**
 * A channel the app's bot already admins: accessHash/channelId come from
 * `getAdminedPublicChannelsById`, so nothing is created on Telegram — the row
 * is stored as-is.
 */
@InputType()
export class AdminedPublicChannelInput {
  @Field(() => String)
  appId: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  accessHash: string;

  @Field(() => String)
  channelId: string;

  @Field(() => String)
  raw: string;
}
