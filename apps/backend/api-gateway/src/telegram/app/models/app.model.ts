import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { TelegramChannelModel } from '../../channel/models';
import { TelegramApp } from '@proto/telegram/telegram.interfaces';
import {
  FileRequest,
  UpdatePostByIdRequest,
  UpdatePostByIdSuccessResponse,
} from '@proto/telegram/channel.pb';

@ObjectType()
export class TelegramAppModel implements TelegramApp {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  apiHash: string;

  @Field(() => String)
  apiId: string;

  @Field(() => Boolean)
  active: boolean;

  @Field(() => String)
  password: string;

  @Field(() => String)
  phone: string;

  @Field(() => String)
  phoneCodeHash: string;

  @Field(() => String)
  sessionString: string;

  @Field(() => [TelegramChannelModel])
  channels: TelegramChannelModel[];

  @Field(() => [AdminedPublicChannelModel])
  adminedPublicChannels: AdminedPublicChannelModel[];

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => Boolean)
  isDeleted: boolean;
}

@InputType()
export class CreateTelegramAppInput {
  @Field(() => String)
  name: string;

  @Field(() => String)
  apiHash: string;

  @Field(() => String)
  apiId: string;

  @Field(() => String)
  phone: string;

  @Field(() => String)
  password: string;
}

@InputType()
export class UpdateTelegramAppInput {
  @Field(() => ID)
  id: string;

  /** Absent or empty fields keep the stored values. */
  @Field(() => String, { nullable: true })
  phone?: string;

  @Field(() => String, { nullable: true })
  apiId?: string;

  @Field(() => String, { nullable: true })
  apiHash?: string;

  @Field(() => String, { nullable: true })
  password?: string;
}

@ObjectType()
export class GetTelegramAppsCountByAccountOutput {
  @Field(() => Int)
  count: number;
}

@ObjectType()
export class SendCodeByIdOutput {
  @Field(() => Boolean)
  sent: boolean;

  @Field(() => String)
  phoneCodeHash: string;

  @Field(() => Boolean)
  isCodeVIaApp: boolean;
}

@ObjectType()
export class VerifyCodeByIdOutput {
  @Field(() => Boolean)
  verified: boolean;
}

@InputType()
export class DeleteTelegramAppByIdInput {
  @Field(() => ID)
  id: string;
}

@ObjectType()
export class DeleteTelegramAppByIdOutput {
  @Field(() => ID)
  id: string;
}

@ObjectType()
export class DeactivateByIdOutput {
  @Field(() => Boolean)
  active: boolean;
}

@ObjectType()
export class AdminedPublicChannelPhotoModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  buffer: string;
}

@ObjectType()
export class AdminedPublicChannelModel {
  @Field(() => String)
  title: string;

  @Field(() => Int)
  participantsCount: number;

  @Field(() => Boolean)
  creator: boolean;

  @Field(() => String)
  date: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  channelId: string;

  @Field(() => String)
  accessHash: string;

  @Field(() => String, { nullable: true })
  photo?: string | undefined;
}

@InputType()
export class FileRequestInput implements FileRequest {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  text: string;

  @Field(() => String)
  url: string;
}

@InputType()
export class ContentInput {
  @Field(() => String)
  message: string;

  @Field(() => [FileRequestInput])
  files: FileRequestInput[];
}

@InputType()
export class UpdatePostByIdInput implements UpdatePostByIdRequest {
  @Field(() => String)
  appId: string;

  @Field(() => String)
  postId: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  oldContent: ContentInput;

  @Field(() => String)
  newContent: ContentInput;
}

@ObjectType()
export class UpdatePostByIdOutput implements UpdatePostByIdSuccessResponse {
  @Field(() => String)
  postId: string;
}
