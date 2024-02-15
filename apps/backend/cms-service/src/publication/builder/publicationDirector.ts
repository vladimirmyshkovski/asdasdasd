import { CreatePublicationRequestDto } from '../dto/createPublication';
import PublicationBuilder from './publicationBuilder';

export default class PublicationDirector {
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
