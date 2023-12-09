/*
import { IsArray, IsNumber, IsString } from 'class-validator';
import { getPublicationsStatByTags } from 'edgeql/queries';
import {
  Amount,
  Currency,
  GetPublicationsStatByTagsErrorResponse,
  GetPublicationsStatByTagsRequest,
  GetPublicationsStatByTagsResponse,
  GetPublicationsStatByTagsSuccessResponse,
} from '../publication.pb';

export class ViewDto {
  @IsString()
  date: string;

  @IsNumber()
  viewsGrowth: number;
}

export class StatDto {
  @IsNumber()
  viewsCount: number;

  @IsNumber()
  pricePerView: number;

  @IsNumber()
  amount: number;

  @IsArray()
  views: ViewDto[];

  currency: CurrencyDto;
}

export class CurrencyDto implements Currency {
  @IsString()
  name: string;

  @IsString()
  symbol: string;
}

export class AmountDto implements Amount {
  @IsNumber()
  value: number;

  currency: CurrencyDto;
}

export type GetPublicationsStatByTagsParamsType = Parameters<
  typeof getPublicationsStatByTags
>[1];
export type GetPublicationsStatByTagsReturnType = Awaited<
  ReturnType<typeof getPublicationsStatByTags>
>[0];

export class GetPublicationsStatByTagsInputDto
  implements GetPublicationsStatByTagsParamsType
{
  @IsArray()
  tags: string[];
}

export class TGStatStatDto {
  @IsNumber()
  viewsCount: number;
}

export class PostDto {
  tgstatStat: TGStatStatDto;

  @IsNumber()
  pricePerView: number;
}

export class GetPublicationsStatByTagsOutputDto
  implements GetPublicationsStatByTagsReturnType
{
  @IsNumber()
  viewsCount: number;

  @IsNumber()
  pricePerView: number;

  @IsNumber()
  amount: number;

  @IsArray()
  views: ViewDto[];

  currency: CurrencyDto;
}

export class GetPublicationsStatByTagsSuccessResponseDto
  implements GetPublicationsStatByTagsSuccessResponse
{
  //   amount: Amount;
  //   @IsNumber()
  //   views: number;
  stat: StatDto[];
}

export class GetPublicationsStatByTagsResponseDto
  implements GetPublicationsStatByTagsResponse
{
  success?: GetPublicationsStatByTagsSuccessResponse;
  error?: GetPublicationsStatByTagsErrorResponse;
}

export class GetPublicationsStatByTagsRequestDto
  extends GetPublicationsStatByTagsInputDto
  implements GetPublicationsStatByTagsRequest {}
*/
