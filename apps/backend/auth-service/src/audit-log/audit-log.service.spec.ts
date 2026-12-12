import { AuditLogService } from './audit-log.service';
import { internalContextStorage } from '../common/interceptors/internal-context.context';

describe('AuditLogService', () => {
  function build() {
    const querySingle = jest.fn().mockResolvedValue({});
    const service = new AuditLogService({
      client: { querySingle },
    } as never);
    return { service, querySingle };
  }

  it('defaults the actor to the verified internal context', async () => {
    const { service, querySingle } = build();

    await internalContextStorage.run(
      { organizationId: 'org-1', accountId: 'acc-1', exp: 0 },
      () =>
        service.recordAction({
          action: 'MemberRemove',
          resourceType: 'Member',
          resourceId: 'member-1',
          organizationId: 'org-1',
        }),
    );

    expect(querySingle).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ actorId: 'acc-1' }),
    );
  });

  it('skips the row when no actor is available', async () => {
    const { service, querySingle } = build();

    await service.recordAction({
      action: 'MemberRemove',
      resourceType: 'Member',
      resourceId: 'member-1',
      organizationId: 'org-1',
    });

    expect(querySingle).not.toHaveBeenCalled();
  });
});
