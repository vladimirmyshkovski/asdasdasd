import { CreatePublicationRequestDto } from '@kvads/proto/dist/target/cms/publication/dto';
import PublicationBuilder from './publication.builder';

export class StandartPublicationBuilder implements PublicationBuilder {
  private result: CreatePublicationRequestDto;
  reset() {
    this.result = new CreatePublicationRequestDto();
    this.result.channelId = '';
    this.result.postId = '';
    this.result.startDate = '';
    this.result.endDate = '';
  }

  setChannel(channelId: string) {
    this.result.channelId = channelId;
  }

  setPost(postId: string) {
    this.result.postId = postId;
  }

  setStartDate(startDate: string) {
    this.result.startDate = startDate;
  }

  setEndDate(endDate: string): void {
    this.result.endDate = endDate;
  }

  getResult(): CreatePublicationRequestDto {
    return this.result;
  }
}
