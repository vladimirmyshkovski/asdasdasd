import { Api } from 'telegram';
import { ChatPhoto } from '../dto';

export class GetChannelInfoOutputAdapter {
  constructor(channel: Api.Channel) {
    channel.photo;
    this.setCreator(channel.creator);
    this.setMember(channel.left);
    this.setTitle(channel.title);
    this.setDate(channel.date);
    this.setUsername(channel.username);
    if (channel.photo.className == 'ChatPhoto') this.setPhoto(channel.photo);
  }

  setCreator(creator: boolean | undefined) {
    if (creator === undefined)
      throw new Error('GetChannelInfoOutputDto::creator can not be null');
    this.creator = creator;
  }

  setMember(left: boolean | undefined) {
    if (left == undefined || left == true) this.member = false;
    else this.member = true;
  }

  setTitle(title: string) {
    this.title = title;
  }

  setUsername(username: string | undefined) {
    if (username === undefined)
      throw new Error(
        'GetChannelInfoOutputDto::username can not be null for public channel',
      );
    this.username = username;
  }

  setDate(date: number) {
    if (date <= 0)
      throw new Error('GetChannelInfoOutputDto::date must be positive');
    this.date = date;
  }

  setPhoto(photo: Api.ChatPhoto) {
    if (photo)
      this.photo = {
        hasVideo: photo.hasVideo,
        id: photo.photoId,
        strippedThumb: photo.strippedThumb,
        dcId: photo.dcId,
      };
  }

  creator: boolean;
  member: boolean;
  title: string;
  username: string;
  photo?: ChatPhoto;
  date: number;
}
