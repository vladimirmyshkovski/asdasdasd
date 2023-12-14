import {
  DeleteMessageRequest,
  DeleteMessageResponse,
} from './deleteMessage.interface';
import {
  SendMessageRequest,
  SendMessageResponse,
} from './sendMessage.interface';
import {
  UpdateMessageRequest,
  UpdateMessageResponse,
} from './updateMessage.interface';

export * from './base.interface';
export * from './sendMessage.interface';
export * from './updateMessage.interface';
export * from './deleteMessage.interface';

export type Method = 'sendMessage' | 'updateMessage' | 'deleteMessage';
/*

export type Call<Method, Params, Returns> = (
  method: Method,
  params: Params,
) => Promise<Returns>;
*/

interface SendMessageCall {
  (
    params: SendMessageRequest & {
      method: 'sendMessage';
    },
  ): Promise<SendMessageResponse>;
}

export abstract class SendMessageClient {
  call: SendMessageCall;
}

interface UpdateMessageCall {
  (
    params: UpdateMessageRequest & {
      method: 'updateMessage';
    },
  ): Promise<UpdateMessageResponse>;
}

export abstract class UpdateMessageClient {
  call: UpdateMessageCall;
}

interface DeleteMessageCall {
  (
    params: DeleteMessageRequest & {
      method: 'deleteMessage';
    },
  ): Promise<DeleteMessageResponse>;
}

export abstract class DeleteMessageClient {
  call: DeleteMessageCall;
}

/*
export class Client {
  call<MethodName extends Method ? 'sendMessage' : SendMessageRequest :never >(): Promise<void> {
    return;
  }
}
*/
