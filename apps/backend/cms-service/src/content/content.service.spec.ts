import { CmsServiceError } from '@kvads/common-module';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditLogService } from '../audit-log';
import { ContentService } from './content.service';
import { ContentDatabaseProvider } from './providers';

const ORG = 'org-1';
const ID = '22222222-2222-2222-2222-222222222222';
const RAW = '{"prevId":null,"files":[{"text":"hi","url":"u"}]}';

describe('ContentService audit log', () => {
  let service: ContentService;
  let db: Record<string, jest.Mock>;
  let audit: { recordAction: jest.Mock };

  beforeEach(() => {
    db = {
      createContent: jest.fn().mockResolvedValue({ id: ID, versionId: '1' }),
      createMessageContent: jest.fn().mockResolvedValue({ id: ID }),
      getContentById: jest
        .fn()
        .mockResolvedValue({ id: ID, versionId: '1', prev: null }),
      getMessageContentByContentId: jest.fn().mockResolvedValue([]),
      updateContentById: jest.fn().mockResolvedValue({ id: ID }),
      isContentDeletedById: jest.fn().mockResolvedValue({ isDeleted: false }),
      switchIsDeletedContentById: jest.fn().mockResolvedValue({ id: ID }),
    };
    audit = { recordAction: jest.fn().mockResolvedValue(undefined) };
    service = new ContentService(
      db as unknown as ContentDatabaseProvider,
      { emit: jest.fn() } as unknown as EventEmitter2,
      audit as unknown as AuditLogService,
    );
  });

  it('records create', async () => {
    await service.createContent({ raw: RAW, organizationId: ORG } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'ContentCreate',
        resourceType: 'Content',
        resourceId: ID,
        metadata: { organizationId: ORG },
      }),
    );
  });

  it('records update', async () => {
    await service.updateContentById({
      id: ID,
      raw: RAW,
      organizationId: ORG,
    } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'ContentUpdate',
        resourceId: ID,
        metadata: expect.objectContaining({ organizationId: ORG }),
      }),
    );
  });

  it('records delete', async () => {
    await service.deleteContentById({ id: ID, organizationId: ORG } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'ContentDelete',
        resourceId: ID,
        metadata: { organizationId: ORG },
      }),
    );
  });

  it('records restore as an update', async () => {
    db.isContentDeletedById.mockResolvedValue({ isDeleted: true });
    await service.restoreContentById({ id: ID, organizationId: ORG } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'ContentUpdate',
        resourceId: ID,
        metadata: { organizationId: ORG, restored: true },
      }),
    );
  });

  function expectCode(fn: () => void, code: string): void {
    try {
      fn();
    } catch (error) {
      expect(error).toBeInstanceOf(CmsServiceError);
      expect((error as CmsServiceError).code).toBe(code);
      return;
    }
    throw new Error('expected the call to throw');
  }

  it('maps a domain error to CONTENT_DOES_NOT_EXIST', () => {
    expectCode(
      () =>
        service.handleGetContentErrors({
          error: { message: 'nope' },
        } as never),
      'CONTENT_DOES_NOT_EXIST',
    );
  });

  it('maps an empty error to UNRECOGNIZED', () => {
    expectCode(
      () => service.handleGetContentErrors({} as never),
      'UNRECOGNIZED',
    );
  });
});
