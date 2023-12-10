import { Expose, Type } from 'class-transformer';

export class PexelsResponseDto {
  @Type(() => PexelsImageDto)
  images: Array<PexelsImageDto>;

  @Expose({ name: 'totalResults' })
  total_results: number;

  @Expose({ name: 'prevPage' })
  prev_page?: number;

  @Expose({ name: 'nextPage' })
  next_page?: number;
}

export class PexelsImageDto {
  id: number;
  width: number;
  height: number;
  url: string;
  src: ImageSrcDto;
  alt: string;
}

export interface ImageSrcDto {
  original: string;
  large2x: string;
  large: string;
  medium: string;
  small: string;
  portrait: string;
  landscape: string;
  tiny: string;
}
