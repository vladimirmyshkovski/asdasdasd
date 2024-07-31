import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  Content,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdSuccessResponse,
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

class PublicationDto {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  // post: PostDto | undefined;
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  postId: string;
  plan: PlanDto | undefined;
  content: Content | undefined;
  status: string;
  startDate: string;
  endDate: string;
}

export class GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdRequest
{
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Plan ID (UUID4)',
  })
  @IsUUID()
  planId: string;
}

export class GetPublicationsByPlanIdOutputDto
  implements GetPublicationsByPlanIdSuccessResponse
{
  publications: PublicationDto[];
}

export class GetPublicationsByPlanIdRequestDto extends GetPublicationsByPlanIdInputDto {}
export class GetPublicationsByPlanIdResponseDto extends GetPublicationsByPlanIdOutputDto {}
