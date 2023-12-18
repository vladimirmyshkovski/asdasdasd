import { Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { PexelsRequestDto, PexelsResponseDto } from './dto';
import { ConfigService } from '@nestjs/config';
import { plainToClass } from 'class-transformer';
import { PexelsImageDto } from './dto/pexels.response.dto';

@Injectable()
export class PexelsService {
  private readonly headers: Headers;
  private static readonly BASE_URL: string = 'https://api.pexels.com/v1/search';

  @Inject(CACHE_MANAGER)
  private readonly cacheManager: Cache;

  constructor(configService: ConfigService) {
    this.headers = new Headers({
      Authorization: configService.get<string>('auth_token')!,
    });
  }

  private getInterval(
    start: number,
    end: number,
    raw: Array<PexelsImageDto>,
  ): Array<PexelsImageDto> {
    const res: Array<PexelsImageDto> = [];
    /*
    for (let i: number = start; i < end; ++i) {
      res.push(raw[i]);
    }
    */
    return raw.slice(start, end);
    // return res;
  }

  public parseContent(raw: JSON): PexelsRequestDto {
    return plainToClass(PexelsRequestDto, raw);
  }

  private async sendRequest(params: {
    query: string;
    page: number;
  }): Promise<PexelsResponseDto> {
    const { page, query } = params;
    const url = `${PexelsService.BASE_URL}?query=${query}&page=${page}&per_page=${PexelsRequestDto.MAX_IMAGES_COUNT}`;
    const options = {
      method: 'GET',
      headers: this.headers,
    };
    try {
      const response = await fetch(url, options);
      if (response.ok) {
        try {
          const json = await response.json();
          return plainToClass(PexelsResponseDto, json);
        } catch {
          throw Error('blah blah blah 2');
        }
      }
      throw new Error(`${response.status}: ${response.statusText}`);
    } catch {
      throw Error('blah blah blah 1');
    }
  }

  public async findImage(
    request: PexelsRequestDto,
  ): Promise<PexelsResponseDto> {
    const { query, page } = request;
    const key: string = `${query}_${page}`;
    const cache: string | undefined = await this.cacheManager.get(key);

    let response: PexelsResponseDto;

    if (cache) {
      response = JSON.parse(cache) as PexelsResponseDto;
    } else {
      response = await this.sendRequest({
        query,
        page,
      });
      await this.cacheManager.set(key, JSON.stringify(response));
    }

    response.photos = this.getInterval(
      request.begin,
      request.end,
      response.photos,
    );
    return response;
  }
}
