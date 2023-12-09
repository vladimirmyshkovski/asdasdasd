import { ConsoleLogger, Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom } from 'rxjs';
import {
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
  GetChannelStatRequestDto,
  GetChannelStatResponseDto,
  AddChannelRequestDto,
  AddChannelResponseDto,
  GetPostStatRequestDto,
  GetPostStatResponseDto,
  GetPostInfoRequestDto,
  GetPostInfoResponseDto,
} from './dto';

@Injectable()
export class TGStatService {
  token: string;
  private readonly logger: ConsoleLogger;

  constructor(private readonly httpService: HttpService) {}

  async addChannel(
    request: AddChannelRequestDto,
  ): Promise<AddChannelResponseDto> {
    // const { channelName, country, language, category } = request;
    // const baseURL = 'https://api.tgstat.ru/channels/add';
    // const url = `${baseURL}?channelName=${channelName}&country=${country}&language=${language}&category=${category}&token=${this.token}`;
    const url = 'https://api.tgstat.ru/channels/add';
    const { data } = await firstValueFrom(
      this.httpService.post<AddChannelResponseDto>(url, request).pipe(
        catchError((error: AxiosError) => {
          this.logger.error(error.response.data);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }

  async getChannelInfo(
    request: GetChannelInfoRequestDto,
  ): Promise<GetChannelInfoResponseDto> {
    const { channelId } = request;
    const baseURL = 'https://api.tgstat.ru/channels/get';
    const url = `${baseURL}?channelId=${channelId}&token=${this.token}`;
    const { data } = await firstValueFrom(
      this.httpService.get<GetChannelInfoResponseDto>(url).pipe(
        catchError((error: AxiosError) => {
          this.logger.error(error.response.data);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }

  async getChannelStat(
    request: GetChannelStatRequestDto,
  ): Promise<GetChannelStatResponseDto> {
    const { channelId } = request;
    const baseURL = 'https://api.tgstat.ru/channels/stat';
    const url = `${baseURL}?channelId=${channelId}&token=${this.token}`;
    const { data } = await firstValueFrom(
      this.httpService.get<GetChannelStatResponseDto>(url).pipe(
        catchError((error: AxiosError) => {
          this.logger.error(error.response.data);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }

  async getPostInfo(
    request: GetPostInfoRequestDto,
  ): Promise<GetPostInfoResponseDto> {
    const { postId } = request;
    const baseURL = 'https://api.tgstat.ru/posts/get';
    const url = `${baseURL}?postId=${postId}&token=${this.token}`;
    const { data } = await firstValueFrom(
      this.httpService.get<GetPostInfoResponseDto>(url).pipe(
        catchError((error: AxiosError) => {
          this.logger.error(error.response.data);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }

  async getPostStat(
    request: GetPostStatRequestDto,
  ): Promise<GetPostStatResponseDto> {
    const { postId } = request;
    const baseURL = 'https://api.tgstat.ru/posts/stat';
    const url = `${baseURL}?postId=${postId}&token=${this.token}`;
    const { data } = await firstValueFrom(
      this.httpService.get<GetPostStatResponseDto>(url).pipe(
        catchError((error: AxiosError) => {
          this.logger.error(error.response.data);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }
}
