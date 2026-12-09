import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditLogService } from '../audit-log';
import { PlanService } from './plan.service';
import { PlanDatabaseProvider } from './providers/db.provider';

const ORG = 'org-1';
const ID = '11111111-1111-1111-1111-111111111111';

describe('PlanService audit log', () => {
  let service: PlanService;
  let db: Record<string, jest.Mock>;
  let audit: { recordAction: jest.Mock };

  beforeEach(() => {
    db = {
      createPlan: jest.fn().mockResolvedValue({ id: ID }),
      updatePlanById: jest.fn().mockResolvedValue({ id: ID }),
      isPlanDeletedById: jest.fn().mockResolvedValue({ isDeleted: false }),
      switchIsDeletedPlanById: jest.fn().mockResolvedValue({ id: ID }),
    };
    audit = { recordAction: jest.fn().mockResolvedValue(undefined) };
    service = new PlanService(
      db as unknown as PlanDatabaseProvider,
      { emit: jest.fn() } as unknown as EventEmitter2,
      audit as unknown as AuditLogService,
    );
  });

  it('records create', async () => {
    await service.createPlan({ organizationId: ORG } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'PlanCreate',
        resourceType: 'Plan',
        resourceId: ID,
        metadata: { organizationId: ORG },
      }),
    );
  });

  it('records update', async () => {
    await service.updatePlanById({ id: ID, organizationId: ORG } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'PlanUpdate',
        resourceId: ID,
        metadata: { organizationId: ORG },
      }),
    );
  });

  it('records delete', async () => {
    await service.deletePlanById({ id: ID, organizationId: ORG } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'PlanDelete',
        resourceId: ID,
        metadata: { organizationId: ORG },
      }),
    );
  });

  it('records restore as an update', async () => {
    db.isPlanDeletedById.mockResolvedValue({ isDeleted: true });
    await service.restorePlanById({ id: ID, organizationId: ORG } as never);
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'PlanUpdate',
        resourceId: ID,
        metadata: { organizationId: ORG, restored: true },
      }),
    );
  });
});
