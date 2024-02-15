import { CreatePublicationRequestDto } from '../dto/createPublication';
import PublicationBuilder from './publicationBuilder';

export default class StandartPublicationBuilder implements PublicationBuilder {
  private result: CreatePublicationRequestDto;
  reset() {
    this.result = new CreatePublicationRequestDto();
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
