import { FileRequestDto } from '../dto';
import { FileRequest } from '@kvads/proto/dist/target/telegram/channel.pb';

export class FileRequestAdapter {
  public static toFileRequestDto(file: FileRequest): FileRequestDto {
    return {
      text: file.text,
      url: file.url,
      id: file.id,
      prev: file.prev,
    };
  }
}
