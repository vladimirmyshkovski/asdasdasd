import {
  Processor,
  Process,
  OnQueueActive,
  OnQueueWaiting,
  OnQueueError,
  OnQueueCompleted,
} from '@nestjs/bull';
import { Job } from 'bull';
import { PublicationService } from '../publication.service';

@Processor('cms:publication')
export class PublicationConsumer {
  constructor(private publicationService: PublicationService) {}

  @OnQueueCompleted()
  onCompleted(job: Job) {
    console.log(
      `Completed job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  @OnQueueActive()
  onActive(job: Job) {
    console.log(
      `Processing job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  @OnQueueWaiting()
  onWaiting(job: Job) {
    console.log(
      `Waiting job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  @OnQueueError()
  onError(job: Job) {
    console.error(
      `Error job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  @Process('publish')
  async publish(job: Job<{ id: string }>) {
    const data = await this.publicationService.publishPublicationById(job.data);
    console.log('data in PublicationConsumer.publish', data);
    if (data.success) {
      return { ...data.success };
    }
    if (data.error) {
      return { ...data.error };
    }
  }

  @Process('update')
  async update(job: Job<{ id: string }>) {
    return {
      ...job,
    };
  }

  @Process('unpublish')
  async unpublish(job: Job<{ id: string }>) {
    return {
      ...job,
    };
  }
}
