import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { LifecycleEvent } from './lifecycle.events';

@Injectable()
export class LifecycleLogSubscriber {
  private readonly logger = new Logger(LifecycleLogSubscriber.name);

  @OnEvent('publication.created')
  onPublicationCreated(event: LifecycleEvent): void {
    this.logger.debug(`publication.created ${event.id}`);
  }

  @OnEvent('publication.updated')
  onPublicationUpdated(event: LifecycleEvent): void {
    this.logger.debug(`publication.updated ${event.id}`);
  }

  @OnEvent('publication.deleted')
  onPublicationDeleted(event: LifecycleEvent): void {
    this.logger.debug(`publication.deleted ${event.id}`);
  }

  @OnEvent('plan.created')
  onPlanCreated(event: LifecycleEvent): void {
    this.logger.debug(`plan.created ${event.id}`);
  }

  @OnEvent('plan.updated')
  onPlanUpdated(event: LifecycleEvent): void {
    this.logger.debug(`plan.updated ${event.id}`);
  }

  @OnEvent('plan.deleted')
  onPlanDeleted(event: LifecycleEvent): void {
    this.logger.debug(`plan.deleted ${event.id}`);
  }

  @OnEvent('content.created')
  onContentCreated(event: LifecycleEvent): void {
    this.logger.debug(`content.created ${event.id}`);
  }

  @OnEvent('content.updated')
  onContentUpdated(event: LifecycleEvent): void {
    this.logger.debug(`content.updated ${event.id}`);
  }

  @OnEvent('content.deleted')
  onContentDeleted(event: LifecycleEvent): void {
    this.logger.debug(`content.deleted ${event.id}`);
  }

  @OnEvent('order.created')
  onOrderCreated(event: LifecycleEvent): void {
    this.logger.debug(`order.created ${event.id}`);
  }
}
