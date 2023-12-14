import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './telegram.logger';
import { TelegramAppService } from '../app';

@Injectable()
export class TelegramService {
  private readonly logger: LoggerService = logger;
  constructor(private readonly appService: TelegramAppService) {}
}
