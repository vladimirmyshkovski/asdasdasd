import { ContentDiff, ContentDto, FileRequestDto } from '../dto';
import { FileRequestComparor } from './fileRequestComparor';

/**
 * Compares the content of a published post with the content that should
 * replace it.
 *
 * A message is identified by the id of its `MessageContent` row. The very
 * same row is shared by all versions of a content that did not change the
 * message, therefore:
 *
 * - the same id on both sides  -> the message did not change;
 * - a new row whose `prev` points to a row of the published version
 *   -> the message was edited, the published message has to be edited;
 * - a row of the published version that is not part of the new content
 *   -> the message was deleted;
 * - a new row without a counterpart in the published version
 *   -> the message was added, Telegram does not allow extending an already
 *      published album.
 *
 * A rollback (the new content is composed of the rows of an older version)
 * does not fit the `prev` relation: the row of the older version is not a
 * descendant of the published one. Such a message replaces the published
 * message that stands at the same position of the album.
 */
export class ContentComparor {
  public static calcDiff(
    contentLeft: ContentDto,
    contentRight: ContentDto,
  ): ContentDiff {
    const diff: ContentDiff = {
      deletedFiles: [],
      mutatedFiles: [],
      addedFiles: [],
    };
    const publishedById = new Map(
      contentLeft.files.map((file) => [file.id, file]),
    );
    const pairedPublishedIds = new Set<string>();
    const unmatched: FileRequestDto[] = [];

    contentRight.files.forEach((file) => {
      // The message is shared by both versions, nothing changed.
      const shared = publishedById.get(file.id);
      if (shared) {
        pairedPublishedIds.add(shared.id);
        return;
      }
      // The message is the next generation of a published message.
      const replaced = file.prev ? publishedById.get(file.prev) : undefined;
      if (replaced) {
        pairedPublishedIds.add(replaced.id);
        diff.mutatedFiles.push(ContentComparor.toMutatedFile(file, replaced));
        return;
      }
      unmatched.push(file);
    });

    // The messages that are left replace the published ones: the published
    // message is edited instead of being deleted and replaced by a new one.
    const unmatchedPublished = contentLeft.files.filter(
      (published) => !pairedPublishedIds.has(published.id),
    );
    unmatchedPublished.forEach((published, index) => {
      const file = unmatched[index];
      if (!file) return;
      pairedPublishedIds.add(published.id);
      diff.mutatedFiles.push(
        ContentComparor.toMutatedFile(
          { ...file, prev: published.id },
          published,
        ),
      );
    });

    // The messages that have no published counterpart are new ones.
    diff.addedFiles = unmatched.slice(unmatchedPublished.length);

    for (const published of contentLeft.files) {
      if (!pairedPublishedIds.has(published.id)) {
        diff.deletedFiles.push(published);
      }
    }
    return diff;
  }

  /**
   * Builds the payload of an edited message: the parts that stayed the same
   * are blanked out, so that Telegram only receives what really changed.
   */
  private static toMutatedFile(
    file: FileRequestDto,
    replaced: FileRequestDto,
  ): FileRequestDto {
    const mutated: FileRequestDto = { ...file };
    if (FileRequestComparor.IsTextEqual(replaced, file.text)) mutated.text = '';
    if (FileRequestComparor.IsUrlEqual(replaced, file.url)) mutated.url = '';
    return mutated;
  }
}
