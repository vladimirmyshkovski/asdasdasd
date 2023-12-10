import { Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { PexelsRequestDto, PexelsResponseDto } from './dto';
import { ConfigService } from '@nestjs/config';
import { plainToClass } from 'class-transformer';
import { PexelsConfig } from './config';

@Injectable()
export class PexelsService {
  private readonly headers: Headers;
  private static readonly BASE_URL: string = 'https://api.pexels.com/v1/search';

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    configService: ConfigService,
  ) {
    const { auth_token } = configService.get<PexelsConfig>('pexels')!;
    this.headers = new Headers({
      Authorization: auth_token,
    });
  }

  private async sendRequest(params: {
    query: string;
    page: number;
  }): Promise<PexelsResponseDto> {
    const { page, query } = params;
    const url = `${
      PexelsService.BASE_URL
    }?query=${query}&page=${page}&per_page=${80}`;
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

    if (cache) {
      return JSON.parse(cache) as PexelsResponseDto;
    } else {
      const response: PexelsResponseDto = await this.sendRequest({
        query,
        page,
      });

      await this.cacheManager.set(key, JSON.stringify(response));
      return response;
    }
  }

  // const pexelDto: PexelsResponseDto = new PexelsResponseDto();
  // pexelDto.setTotalResults(res.total_results);

  /*
    if (res.prev_page != undefined)
      pexelDto.setPrevPage(
        Number.parseInt(new URL(res.prev_page).searchParams.get('page')!),
      );
    if (res.next_page != undefined)
      pexelDto.setNextPage(
        Number.parseInt(new URL(res.next_page).searchParams.get('page')!),
      );
    for (
      let i: number = pexelsRequest.getFrom();
      i < pexelsRequest.getFrom() + pexelsRequest.getAmount();
      ++i
    ) {
      pexelDto.addImage(new PexelsImage(res.photos[i]));
    }
    */

  // return pexelDto;

  //const body: Uint8Array | undefined = (await response.body?.getReader().read())?.value;
  //return body != undefined ? new TextDecoder().decode(body) : "";
}
