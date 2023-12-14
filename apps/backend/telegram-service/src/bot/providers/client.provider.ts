import { Injectable } from '@nestjs/common';
import {
  SendMessageRequest,
  SendMessageResponse,
  UpdateMessageRequest,
  UpdateMessageResponse,
  DeleteMessageRequest,
  DeleteMessageResponse,
} from './interfaces';

@Injectable()
export class TelegramBotClientProvider {
  private readonly TELEGRAM_BASE_URI = `https://api.telegram.org/bot`;
  private token = '';

  setToken(token: string) {
    this.token = token;
  }

  async call(
    params: SendMessageRequest | UpdateMessageRequest | DeleteMessageRequest,
  ): Promise<
    SendMessageResponse | UpdateMessageResponse | DeleteMessageResponse
  > {
    if (!this.token || !params.token) {
      throw new Error('Need a token to call a Telegram bot');
    }
    const token = this.token || params.token;
    const uri = `${this.TELEGRAM_BASE_URI}${token}/${params.method}`;
    const response = await fetch(uri, {
      body: JSON.stringify(params),
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  }

  public async sendMessage(
    params: SendMessageRequest,
  ): Promise<SendMessageResponse> {
    const response = await this.call({ ...params, method: 'sendMessage' });
    return response;
  }

  public async updateMessage(
    params: UpdateMessageRequest,
  ): Promise<UpdateMessageResponse> {
    const response = await this.call({ ...params, method: 'updateMessage' });
    return response;
  }

  public async deleteMessage(
    params: DeleteMessageRequest,
  ): Promise<DeleteMessageResponse> {
    const response = await this.call({ ...params, method: 'deleteMessage' });
    return response;
  }
}
