import { IsArray, IsString, IsUUID } from 'class-validator';

export class PublicationDto {
  // @IsUUID()
  id: string;

  // @IsUUID()
  content: string;

  // @IsString()
  text: string;

  // @IsArray()
  tags: string[];

  // @IsString()
  publicationDate?: string;

  // @IsString()
  deletionDate?: string;

  // @IsString()
  channel?: string;
}
