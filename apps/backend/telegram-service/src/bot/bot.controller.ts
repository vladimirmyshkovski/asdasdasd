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
} from '@kvads/proto/target/telegram/bot.pb';
import { TelegramBotService } from './bot.service';
import { TelegramProxy } from '../common/decorators/telegram-proxy.decorator';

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

  /**
   * Stub: Telegram Bot webhook handler (planned, not implemented).
   *
   * Planned flow when implemented:
   *  1. Telegram POSTs to api-gateway HTTP webhook endpoint (URL TBD).
   *  2. api-gateway verifies `X-Telegram-Bot-Api-Secret-Token` header per
   *     Telegram Bot API spec.
   *  3. api-gateway parses JSON update and calls this RPC with `(botId, data)`.
   *  4. telegram-service looks up bot + dispatches update to bot logic.
   *
   * Open decision: bot runner (Grammy library vs raw @telegram-apps/api —
   * Grammy adds convenience but a new dep). Deferred to implementation time.
   *
   * Currently returns `{}`: no HTTP webhook endpoint exists in api-gateway
   * today, so this RPC has 0 callers. Do NOT delete the proto RPC — it is
   * the contract surface for the future HTTP layer.
   *
   * Audit: docs/audits/telegram-honest-audit-2026-08-26.md (T1-TS-1).
   * Reclassified PLANNED — awaiting HTTP webhook endpoint + bot runner
   * choice; not a forgotten stub.
   */
  @TelegramProxy()
  async handleWebhookByBotId(
    _request: HandleWebhookByBotIdRequest,
  ): Promise<HandleWebhookByBotIdResponse> {
    return {};
  }
}
