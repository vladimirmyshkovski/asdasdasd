import { Injectable } from '@nestjs/common';
import type { Api } from 'telegram';

@Injectable()
export class TelegramAppClientParser {
  private parseChatPhoto(photo: Api.TypeChatPhoto) {
    if (photo.className === 'ChatPhoto') {
      return photo.toJSON();
    }
  }

  parseChat(chat: Api.TypeChat) {
    if ('creator' in chat.originalArgs) {
      let image = {
        id: '',
        data: '',
      };
      const { photo, title, id, participantsCount, creator, date } =
        chat.originalArgs;

      if (
        typeof photo.originalArgs === 'object' &&
        'photoId' in photo.originalArgs
      ) {
        image = {
          id: photo.originalArgs.photoId.toString(),
          data: `${photo.originalArgs.strippedThumb}`, //.toString(),
        };
      }
      return {
        username: '',
        photo: {
          id: '',
          buffer: '',
        },
        title,
        id: id.toString(),
        participantsCount: participantsCount ? participantsCount : 0,
        creator: Boolean(creator),
        date: date.toString(),
        image,
      };
    }
  }

  parseUser(user: Api.TypeUser) {
    if (user.className === 'UserEmpty') {
    } else if (user.className === 'User') {
      const accessHash = user.accessHash;
      const langCode = user.langCode;
    }
    return user;
  }
}
