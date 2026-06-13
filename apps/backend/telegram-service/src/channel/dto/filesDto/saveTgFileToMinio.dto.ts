import { Api, TelegramClient } from 'telegram';

export class SaveTgFileToMinioInputDto {
  client: TelegramClient;
  media: Api.TypeMessageMedia;
  location?: Api.TypeInputFileLocation;
  objectName: string;
}

export class SaveTgFileToMinioOutputDto {
  url: string;
}
