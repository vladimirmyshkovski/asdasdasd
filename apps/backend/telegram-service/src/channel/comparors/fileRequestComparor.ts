import { FileRequestDto } from '../dto';

export class FileRequestComparor {
  public static IsTextEqual(
    file: FileRequestDto,
    text: string | undefined,
  ): boolean {
    if (
      (!file.text && !text) ||
      (file.text && text && file.text.localeCompare(text) == 0)
    )
      return true;
    else return false;
  }

  public static IsUrlEqual(
    file: FileRequestDto,
    url: string | undefined,
  ): boolean {
    if (
      (!file.url && !url) ||
      (file.url && url && file.url.localeCompare(url) == 0)
    )
      return true;
    else return false;
  }

  public static equals(
    fileLeft: FileRequestDto,
    fileRight: FileRequestDto,
  ): boolean {
    if (
      FileRequestComparor.IsTextEqual(fileLeft, fileRight.text) &&
      FileRequestComparor.IsUrlEqual(fileLeft, fileRight.url) &&
      fileLeft.id.localeCompare(fileRight.id) == 0
    )
      return true;
    else return false;
  }
}
