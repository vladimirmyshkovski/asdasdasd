import { ConsoleLogger } from '@nestjs/common';
import { CreatePaymentRequest, CreatePaymentResponse } from './dto/createPayment';
import { HttpService } from '@nestjs/axios';
export declare class YaKassaService {
    private readonly httpService;
    private readonly logger;
    constructor(httpService: HttpService, logger: ConsoleLogger);
    createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResponse>;
}
