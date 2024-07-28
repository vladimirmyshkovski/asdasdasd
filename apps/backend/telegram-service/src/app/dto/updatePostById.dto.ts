import {
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
  UpdatePostByIdErrorResponse,
  UpdatePostByIdSuccessResponse,
  EditMessageInChannelByAppIdErrorResponse_ErrorCode,
  Content,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { FileRequestDto } from './sendMessageToChannelsByAppId.dto';

class ContentDiff {
  deletedFiles: FileRequestDto[];
  mutatedFiles: FileRequestDto[];
}

export class ContentDto implements Content {
  constructor(content: Content) {
    this.message = content.message;
    this.files = content.files.map((file) => new FileRequestDto(file));
  }

  message: string;
  files: FileRequestDto[];

  public equals(content: ContentDto): boolean {
    if (this.message.localeCompare(content.message) == 0) {
      for (let i = 0; i < this.files.length; i++) {
        if (!this.files[i].equals(content.files[i])) return false;
      }
      return true;
    } else return false;
  }

  public calcDiff(content: ContentDto): ContentDiff {
    const diff: ContentDiff = { deletedFiles: [], mutatedFiles: [] };
    for (let i = 0; i < this.files.length; i++) {
      let file: FileRequestDto | undefined;
      this.files.forEach((_file) => {
        if (_file.id.localeCompare(content.files[i].id) == 0) {
          file = _file;
        }
      });
      if (!file) {
        diff.deletedFiles.push(content.files[i]);
      } else {
        if (!file.equals(content.files[i])) {
          const oldFile: FileRequestDto = this.files.filter(
            (_file) => _file.id == content.files[i].id,
          )[0];
          const newfile: FileRequestDto = content.files[i];

          if (oldFile.text.localeCompare(newfile.text) == 0) newfile.text = '';
          if (oldFile.url.localeCompare(newfile.url) == 0) newfile.url = '';
          diff.mutatedFiles.push(newfile);
        }
      }
    }
    return diff;
  }
}

export class UpdatePostByIdRequestDto implements UpdatePostByIdRequest {
  constructor(request: UpdatePostByIdRequest) {
    this.appId = request.appId;
    this.postId = request.postId;
    this.oldContent = new ContentDto(request.oldContent!);
    this.newContent = new ContentDto(request.newContent!);
  }

  appId: string;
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
  code: EditMessageInChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}
