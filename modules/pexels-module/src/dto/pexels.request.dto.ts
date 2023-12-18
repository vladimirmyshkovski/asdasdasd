import { IsNumber, IsString, Min, Max, IsNotEmpty } from 'class-validator';

export class PexelsRequestDto {
  @IsString()
  @IsNotEmpty()
  query: string;

  @IsNumber()
  @Min(1)
  @Max(80)
  page: number;

  @IsNumber()
  @Min(1, { message: 'begin mast be from 1-80' })
  @Max(80, { message: 'begin mast be from 1-80' })
  begin: number;

  @IsNumber()
  @Min(1, { message: 'end mast be from 1-80' })
  @Max(80, { message: 'end mast be from 1-80' })
  end: number;

  public static readonly MAX_IMAGES_COUNT: number = 80;
  public static readonly MIN_IMAGES_COUNT: number = 1;
}
