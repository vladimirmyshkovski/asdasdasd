import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TelegramChannelService } from './channel.service';
import {} from './channel.pb';

@Controller('telegram/apps')
@ApiTags('telegram/apps')
export class TelegramChannelController {
  constructor(
    private readonly telegramChannelService: TelegramChannelService,
  ) {}
}
