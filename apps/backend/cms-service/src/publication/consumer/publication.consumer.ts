import {
  Processor,
  Process,
  OnQueueActive,
  OnQueueWaiting,
  OnQueueError,
  OnQueueCompleted,
  OnQueueFailed,
} from '@nestjs/bull';
import type { Job } from 'bull';
import { UpdatePublicationByIdRequestDto } from '@kvads/proto/target/cms/publication/dto/updatePublicationById.dto';
import { PublicationService } from '../publication.service';
import { PublicationPublisherService } from '../publisher/publication.publisher.service';

@Processor('cms:publication')
export class PublicationConsumer {
  constructor(
    private publicationService: PublicationService,
    private publicationPublisherService: PublicationPublisherService,
  ) {}

  @OnQueueCompleted()
  onCompleted(job: Job) {
    console.log(`Completed job ${job.id} of type ${job.name} with data `);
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

  @OnQueueFailed()
  onFailed(job: Job, error: Error) {
    console.error(
      `Error job ${job.id} of type ${job.name} with error ${error}...`,
    );
  }

  @OnQueueError()
  onError(error: Error) {
    console.error(`Error in job ${error}...`);
  }

  @Process('publish')
  async publish(job: Job<{ id: string }>) {
    const data = await this.publicationPublisherService.publishPublicationById(
      job.data,
    );
    return { ...data };
    // if (data.success) {
    //   return { ...data.success };
    // }
    // if (data.error) {
    //   return { ...data.error };
    // }
  }

  @Process('update')
  async update(job: Job<UpdatePublicationByIdRequestDto>) {
    const data = await this.publicationService.updatePublicationById(job.data);
    return { ...data };
  }

  @Process('unpublish')
  async unpublish(job: Job<{ id: string }>) {
    const data = await this.publicationService.unpublishPublicationById(
      job.data,
    );
    return { ...data };
  }
}
