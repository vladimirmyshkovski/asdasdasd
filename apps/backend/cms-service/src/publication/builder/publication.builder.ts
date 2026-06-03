import { CreatePublicationRequestDto } from '@kvads/proto/dist/target/cms/publication/dto';

export default interface PublicationBuilder {
  reset(): void;
  setChannel(channelId: string): void;
  setPost(postId: string): void;
  setStartDate(startDate: string): void;
  setEndDate(endDate: string): void;
  getResult(): CreatePublicationRequestDto;
}
