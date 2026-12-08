import { ContentComparor } from './ContentComparor';
import { ContentDto, FileRequestDto } from '../dto';

const file = (
  values: Partial<FileRequestDto> & { id: string },
): FileRequestDto =>
  ({
    text: '',
    url: '',
    ...values,
  }) as FileRequestDto;

const content = (files: FileRequestDto[]): ContentDto => ({ files });

describe('ContentComparor.calcDiff', () => {
  it('treats a shared message as unchanged', () => {
    const shared = file({ id: 'a', text: 'hello' });
    const diff = ContentComparor.calcDiff(content([shared]), content([shared]));

    expect(diff.deletedFiles).toEqual([]);
    expect(diff.mutatedFiles).toEqual([]);
    expect(diff.addedFiles).toEqual([]);
  });

  it('detects an edited message through its prev link', () => {
    const published = file({ id: 'a', text: 'hello', url: 'u1' });
    const edited = file({ id: 'a2', prev: 'a', text: 'bye', url: 'u1' });

    const diff = ContentComparor.calcDiff(
      content([published]),
      content([edited]),
    );

    expect(diff.deletedFiles).toEqual([]);
    expect(diff.addedFiles).toEqual([]);
    expect(diff.mutatedFiles).toHaveLength(1);
    // The unchanged part of the message is blanked out.
    expect(diff.mutatedFiles[0].text).toBe('bye');
    expect(diff.mutatedFiles[0].url).toBe('');
    expect(diff.mutatedFiles[0].prev).toBe('a');
  });

  it('detects a deleted message', () => {
    const first = file({ id: 'a', text: 'first' });
    const second = file({ id: 'b', text: 'second' });

    const diff = ContentComparor.calcDiff(
      content([first, second]),
      content([first]),
    );

    expect(diff.deletedFiles.map((f) => f.id)).toEqual(['b']);
    expect(diff.mutatedFiles).toEqual([]);
    expect(diff.addedFiles).toEqual([]);
  });

  it('detects an added message', () => {
    const published = file({ id: 'a', text: 'first' });
    const added = file({ id: 'b', text: 'second' });

    const diff = ContentComparor.calcDiff(
      content([published]),
      content([published, added]),
    );

    expect(diff.addedFiles.map((f) => f.id)).toEqual(['b']);
    expect(diff.deletedFiles).toEqual([]);
    expect(diff.mutatedFiles).toEqual([]);
  });

  it('keeps the order of the album when a message is inserted', () => {
    const first = file({ id: 'a', text: 'first' });
    const second = file({ id: 'b', text: 'second' });
    const inserted = file({ id: 'c', text: 'inserted' });

    const diff = ContentComparor.calcDiff(
      content([first, second]),
      content([first, inserted, second]),
    );

    expect(diff.deletedFiles).toEqual([]);
    expect(diff.mutatedFiles).toEqual([]);
    expect(diff.addedFiles.map((f) => f.id)).toEqual(['c']);
  });

  it('falls back to the position when a message was edited twice', () => {
    const published = file({ id: 'a', text: 'first' });
    // `prev` points to a generation that was never published.
    const editedTwice = file({ id: 'a3', prev: 'a2', text: 'third' });

    const diff = ContentComparor.calcDiff(
      content([published]),
      content([editedTwice]),
    );

    expect(diff.addedFiles).toEqual([]);
    expect(diff.deletedFiles).toEqual([]);
    expect(diff.mutatedFiles).toHaveLength(1);
    // The published message is the one that has to be edited.
    expect(diff.mutatedFiles[0].prev).toBe('a');
    expect(diff.mutatedFiles[0].text).toBe('third');
  });

  it('replaces the published message when the content was rolled back', () => {
    const shared = file({ id: 'a', text: 'first' });
    // The published version holds the next generation of the second message.
    const published = file({ id: 'b2', prev: 'b', text: 'edited' });
    // The rollback reuses the row of the older version.
    const rolledBack = file({ id: 'b', text: 'second' });

    const diff = ContentComparor.calcDiff(
      content([shared, published]),
      content([shared, rolledBack]),
    );

    expect(diff.addedFiles).toEqual([]);
    expect(diff.deletedFiles).toEqual([]);
    expect(diff.mutatedFiles).toHaveLength(1);
    // The published message is the one that has to be edited.
    expect(diff.mutatedFiles[0].prev).toBe('b2');
    expect(diff.mutatedFiles[0].id).toBe('b');
    expect(diff.mutatedFiles[0].text).toBe('second');
  });
});
