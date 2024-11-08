import {
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
  UpdatePostByIdErrorResponse,
  UpdatePostByIdSuccessResponse,
  Content,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { FileRequestDto } from '../messageDto/sendMessageToChannelsByChannelId.dto';
import { FileRequestAdapter } from '../../adapters/fileRequestAdapter';
import { FileRequestComparor } from '../../comparors/fileRequestComparor';
import { ContentAdapter } from '../../adapters/contentAdapter';

export class ContentDiff {
  deletedFiles: FileRequestDto[];
  mutatedFiles: FileRequestDto[];
}

export class ContentDto implements Content {
  // constructor(content: Content) {
  //   this.files = content.files.map((file) =>
  //     FileRequestAdapter.toFileRequestDto(file),
  //   );
  // }

  files: FileRequestDto[];

  // public equals(content: ContentDto): boolean {
  //   for (let i = 0; i < this.files.length; i++) {
  //     if (!new FileRequestComparor(this.files[i]).equals(content.files[i]))
  //       return false;
  //   }
  //   return true;
  // }

  // public calcDiff(content: ContentDto): ContentDiff {
  //   const diff: ContentDiff = { deletedFiles: [], mutatedFiles: [] };
  //   for (let i = 0; i < this.files.length; i++) {
  //     let file: FileRequestDto | undefined;

  //     if (
  //       content.files[i] &&
  //       this.files[i].id.localeCompare(content.files[i].prev!) == 0
  //     ) {
  //       file = this.files[i];
  //     }

  //     if (!file) {
  //       diff.deletedFiles.push(this.files[i]);
  //     } else {
  //       if (!new FileRequestComparor(file).equals(content.files[i])) {
  //         const oldFile: FileRequestDto = this.files.filter(
  //           (_file) => _file.id == content.files[i].prev,
  //         )[0];
  //         const newfile: FileRequestDto = content.files[i];

  //         if (new FileRequestComparor(oldFile).IsTextEqual(newfile.text))
  //           newfile.text = '';
  //         if (new FileRequestComparor(oldFile).IsUrlEqual(newfile.url))
  //           newfile.url = '';
  //         diff.mutatedFiles.push(newfile);
  //       }
  //     }
  //   }
  //   return diff;
  // }
}

export class UpdatePostByIdRequestDto implements UpdatePostByIdRequest {
  constructor(request: UpdatePostByIdRequest) {
    this.postId = request.postId;
    this.oldContent = ContentAdapter.toContentDto(request.oldContent);
    this.newContent = ContentAdapter.toContentDto(request.newContent);
  }

  postId: string;
  oldContent: ContentDto | undefined;
  newContent: ContentDto | undefined;
}

export class UpdatePostByIdResponseDto implements UpdatePostByIdResponse {
  error?: UpdatePostByIdErrorResponseDto;
  success?: UpdatePostByIdSuccessResponseDto;
}

export class UpdatePostByIdSuccessResponseDto
  implements UpdatePostByIdSuccessResponse
{
  postId: string;
}

export class UpdatePostByIdErrorResponseDto
  implements UpdatePostByIdErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}
