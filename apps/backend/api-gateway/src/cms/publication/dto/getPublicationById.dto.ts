import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  Content,
  GetPublicationByIdRequest,
  GetPublicationByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

class PlanDto {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Plan ID (UUID4)',
  })
  @IsUUID()
  id: string;
}

class PostDto {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Post ID (UUID4)',
  })
  @IsUUID()
  id: string;
}

export class GetPublicationByIdInputDto implements GetPublicationByIdRequest {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Publication ID (UUID4)',
  })
  @IsUUID()
  id: string;
}

export class GetPublicationByIdOutputDto
  implements GetPublicationByIdSuccessResponse
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  postId: string;
  // post: PostDto;

  plan: PlanDto;

  content: Content;
  status: string;
  startDate: string;
  endDate: string;
}

export class GetPublicationByIdRequestDto extends GetPublicationByIdInputDto {}
export class GetPublicationByIdResponseDto extends GetPublicationByIdOutputDto {}
