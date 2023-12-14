import type { TelegramBotRequest } from './base.interface';

export interface DeleteMessageRequest extends TelegramBotRequest {
  text: string;
  chat_id: string;
  parse_mode?: 'text' | 'html' | 'markdown';
  message_thread_id?: number;
  entities?: object[];
  disable_web_page_preview?: boolean;
  disable_notification?: boolean;
  protect_content?: boolean;
  reply_to_message_id?: number;
  allow_sending_without_reply?: boolean;
  reply_markup?: object;

  method: 'deleteMessage';
}

export interface DeleteMessageResponse {
  message_id: number;
  message_thread_id: number;
}
