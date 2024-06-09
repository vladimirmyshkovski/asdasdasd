import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import {
  CreateTelegramAppRequestDto,
  CreateTelegramAppResponseDto,
  GetAdminedPublicChannelsByAppIdRequestDto,
  GetAdminedPublicChannelsByAppIdResponseDto,
  GetTelegramAppsByAccountRequestDto,
  GetTelegramAppsByAccountResponseDto,
} from './dtos';
import { TelegramAppService } from './app.service';
import { parseGRPCResponse } from '../../common/helpers';
import { SendCodeByAppIdRequest, SendCodeByAppIdResponse } from './app.pb';
import { GqlUser, JwtUser } from '../../auth';

@Controller('telegram/apps')
@ApiTags('telegram/apps')
export class TelegramAppController {
  constructor(private readonly telegramAppService: TelegramAppService) {}

  /**
   * Create Telegram Account
   */
  @Post('')
  @ApiCreatedResponse({
    description: 'Returns account id (uuid)',
    type: CreateTelegramAppResponseDto,
  })
  async createTelegramApp(@Body() payload: CreateTelegramAppRequestDto) {
    const response = await this.telegramAppService.createTelegramApp(payload);
    console.log('response in controller', response);
    const success = response;
    return { success };
  }

  /**
   * Get Telegram accounts by account
   */
  @Get()
  @ApiOkResponse({
    description: 'Telegram accounts',
    type: GetTelegramAppsByAccountResponseDto,
  })
  async getTelegramAppsByAccount(
    @Param() request: GetTelegramAppsByAccountRequestDto,
    @JwtUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const success = await this.telegramAppService.getTelegramAppsByAccount({
      account,
    });
    return { success };
  }

  /**
   * Confirm Telegram account by id
   */
  // @Post(':id/confirm')
  // @ApiOkResponse({
  //   description: 'Confirm Telegram account by id',
  //   type: CreateTelegramAppSuccessResponseDto,
  // })
  // @ApiNotFoundResponse({
  //   description: '',
  // })
  // @ApiBadRequestResponse({
  //   description: '',
  //   type: CreateTelegramAppErrorResponseDto,
  // })
  // async confirmTelegramAppById(
  //   @Param() params: ConfirmTelegramAppByIdRequestParamsDto,
  //   @Body() body: ConfirmTelegramAppByIdRequestBodyDto,
  // ) {
  //   const { success } = await this.telegramService.confirmTelegramAppById({
  //     ...params,
  //     ...body,
  //   });
  //   return { success };
  // }

  /**
   * Confirm Telegram account by id
   */
  @Get(':id/adminedPublicChannels')
  @ApiOkResponse({
    description: 'Admined public channels',
    type: GetAdminedPublicChannelsByAppIdResponseDto,
  })
  async getAdminPublicChannels(
    @Param() params: GetAdminedPublicChannelsByAppIdRequestDto,
  ) {
    const response = await parseGRPCResponse(
      this.telegramAppService.getAdminedPublicChannelsByAppId(params),
    );
    // return { success };
  }

  @Post('sendCode/:id')
  async sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> {
    const { phoneCodeHash, isCodeViaApp } = await parseGRPCResponse(
      this.telegramAppService.sendCodeByAppId(request),
    );
    if (phoneCodeHash && isCodeViaApp) {
      return {};
    }
    return { error: { code: -1, message: '' } };
  }

  //   @Post('bots/webhook/:id')
  //   async handleWebhook(
  //     request: HandleWebhookRequestDto,
  //   ): Promise<HandleWebhookResponseDto> {
  //     return await this.telegramService.handleWebhook(request);
  //   }

  /**
   * Test Telegram action by id
   */
  // @Get(':id/test')
  // @ApiOkResponse({
  //   description: 'Admined public channels',
  //   type: GetTelegramAppByIdAndCallSuccessResponseDto,
  // })
  // async getTelegramAppByIdAndCall(
  //   @Param() params: GetTelegramAppByIdAndCallRequestDto,
  // ) {
  //   const success = await this.telegramService.getTelegramAppByIdAndCall(
  //     params,
  //   );
  //   return { success };
  // }
}
// }
