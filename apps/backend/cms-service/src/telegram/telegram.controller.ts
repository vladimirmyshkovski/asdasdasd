import { Controller } from '@nestjs/common';
import {
  TelegramServiceController,
  TelegramServiceControllerMethods,
} from './telegram.pb';

@Controller()
@TelegramServiceControllerMethods()
export class TelegramController implements TelegramServiceController {}
