import { ContentDiff, ContentDto, FileRequestDto } from '../dto';
import { FileRequestComparor } from './fileRequestComparor';

export class ContentComparor {
  public static equals(
    contentLeft: ContentDto,
    contentRight: ContentDto,
  ): boolean {
    for (let i = 0; i < contentLeft.files.length; i++) {
      if (
        !FileRequestComparor.equals(contentLeft.files[i], contentRight.files[i])
      )
        return false;
    }
    return true;
  }

  public static calcDiff(
    contentLeft: ContentDto,
    contentRight: ContentDto,
  ): ContentDiff {
    const diff: ContentDiff = { deletedFiles: [], mutatedFiles: [] };
    for (let i = 0; i < contentLeft.files.length; i++) {
      let file: FileRequestDto | undefined;

      if (
        contentRight.files[i] &&
        contentLeft.files[i].id.localeCompare(
          contentRight.files[i].prev ?? '',
        ) == 0
      ) {
        file = contentLeft.files[i];
      }

      if (!file) {
        diff.deletedFiles.push(contentLeft.files[i]);
      } else {
        if (!FileRequestComparor.equals(file, contentRight.files[i])) {
          const oldFile: FileRequestDto = contentLeft.files.filter(
            (_file) => _file.id == contentRight.files[i].prev,
          )[0];
          const newfile: FileRequestDto = contentRight.files[i];

          if (FileRequestComparor.IsTextEqual(oldFile, newfile.text))
            newfile.text = '';
          if (FileRequestComparor.IsUrlEqual(oldFile, newfile.url))
            newfile.url = '';
          diff.mutatedFiles.push(newfile);
        }
      }
    }
    return diff;
  }
}
