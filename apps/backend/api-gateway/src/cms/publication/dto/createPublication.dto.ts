import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  CreatePublicationRequest,
  CreatePublicationSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

export class CreatePublicationInputDto implements CreatePublicationRequest {
  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Content ID (UUID4)',
  })
  @IsUUID()
  contentId: string;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Plan ID (UUID4)',
  })
  @IsUUID()
  planId: string;

  @ApiProperty({
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    description: 'Post ID (UUID4)',
  })
  @IsUUID()
  postId: string;

  startDate: string;
  endDate: string;
}

export class CreatePublicationOutputDto
  implements CreatePublicationSuccessResponse
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;
}

export class CreatePublicationRequestDto extends CreatePublicationInputDto {}
export class CreatePublicationResponseDto extends CreatePublicationOutputDto {}
