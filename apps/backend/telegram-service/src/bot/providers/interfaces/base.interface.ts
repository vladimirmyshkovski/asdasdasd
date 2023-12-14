export interface TelegramBotRequest {
  token: string;
  method: 'sendMessage' | 'deleteMessage' | 'updateMessage';
}

export interface User {
  id: number;
  is_bot: boolean;
  first_name: string;
  last_name: string;
}

export interface Chat {
  id: number;
  type: string;
  title: string;
}
