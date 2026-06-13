import { Api } from 'telegram/tl/api';
import { FileMetadata } from '../../filesDto/sendMedia.dto';

export interface DocumentAttributes {
  getFileAttributes(
    fileMetadata: FileMetadata,
    params?: any,
  ): Promise<Api.TypeDocumentAttribute[]>;
}
