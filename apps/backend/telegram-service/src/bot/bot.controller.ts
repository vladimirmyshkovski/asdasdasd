import { Controller } from '@nestjs/common';
import {
  GetTelegramBotByIdRequestDto,
  GetTelegramBotByIdResponseDto,
} from './dto';
import {
  CreateTelegramBotErrorCode,
  CreateTelegramBotRequest,
  CreateTelegramBotResponse,
  GetTelegramBotByIdErrorCode,
  HandleWebhookByBotIdRequest,
  HandleWebhookByBotIdResponse,
} from '@kvads/proto/src/target/telegram/bot.pb';
import { TelegramBotService } from './bot.service';

@Controller()
export class TelegramBotController {
  constructor(private readonly telegramBotService: TelegramBotService) {}

  async getTelegramBotById(
    request: GetTelegramBotByIdRequestDto,
  ): Promise<GetTelegramBotByIdResponseDto> {
    const data = await this.telegramBotService.getTelegramBotById(request);
    if (data) {
      return { success: { id: request.id, ...data } };
    } else {
      return {
        error: { code: GetTelegramBotByIdErrorCode.UNRECOGNIZED, message: '' },
      };
    }
  }

  async createTelegramBot(
    request: CreateTelegramBotRequest,
  ): Promise<CreateTelegramBotResponse> {
    const data = await this.telegramBotService.createTelegramBot(request);
    if (data) {
      return { success: { ...data } };
    } else {
      return {
        error: { code: CreateTelegramBotErrorCode.UNRECOGNIZED, message: '' },
      };
    }
  }

  async handleWebhookByBotId(
    _request: HandleWebhookByBotIdRequest,
  ): Promise<HandleWebhookByBotIdResponse> {
    return {};
  }
}
