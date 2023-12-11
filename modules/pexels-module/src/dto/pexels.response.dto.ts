import { Expose, Type } from 'class-transformer';

export class PexelsResponseDto {
  @Type(() => PexelsImageDto)
  photos: Array<PexelsImageDto>;

  @Expose({ name: 'total_results' })
  readonly total_results: number;

  @Expose({ name: 'prev_page' })
  readonly prev_page?: string;

  @Expose({ name: 'next_page' })
  readonly next_page?: string;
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
