import { ConsoleLogger, Injectable } from '@nestjs/common';
import {
  CreatePaymentRequest,
  CreatePaymentResponse,
} from './dto/createPayment';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom } from 'rxjs';

@Injectable()
export class YaKassaService {
  constructor(
    private readonly httpService: HttpService,
    private readonly logger: ConsoleLogger,
  ) {}

  async createPayment(
    request: CreatePaymentRequest,
  ): Promise<CreatePaymentResponse> {
    const url = 'https://api.yookassa.ru/v3/payments';
    const { data } = await firstValueFrom(
      this.httpService.post<CreatePaymentResponse>(url, request).pipe(
        catchError((error: AxiosError) => {
          this.logger.error(error.response.data);
          throw 'An error happened!';
        }),
      ),
    );
    return data;
  }
}
