import { Content } from '@kvads/proto/dist/target/telegram/channel.pb';
import { ContentDto } from '../dto';
import { FileRequestAdapter } from './fileRequestAdapter';

export class ContentAdapter {
  public static toContentDto(content: Content | undefined): ContentDto {
    if (!content) throw new Error('toContentDto::content was undefined');
    return {
      files: content.files.map((file) =>
        FileRequestAdapter.toFileRequestDto(file),
      ),
    };
  }
}
