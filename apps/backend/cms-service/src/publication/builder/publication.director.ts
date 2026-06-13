import { CreatePublicationRequestDto } from '@kvads/proto/dist/target/cms/publication/dto';
import PublicationBuilder from './publication.builder';

export class PublicationDirector {
  makeStandartPublication(
    publicationBuilder: PublicationBuilder,
    componentList: any,
  ): CreatePublicationRequestDto {
    publicationBuilder.reset();
    if (componentList.channelId)
      publicationBuilder.setChannel(componentList.channelId);
    if (componentList.postId) publicationBuilder.setPost(componentList.postId);
    if (componentList.startDate)
      publicationBuilder.setStartDate(componentList.startDate);
    if (componentList.endDate)
      publicationBuilder.setEndDate(componentList.endDate);
    return publicationBuilder.getResult();
  }
}
