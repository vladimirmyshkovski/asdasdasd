export class GetClientInputOptionsDto {
  connectionRetries: number;
}

export class GetClientInputDto {
  stringSession: string; // StringSession;
  apiId: number;
  apiHash: string;
  options: GetClientInputOptionsDto;
  appId: string;
}

export class SetClientInputDto extends GetClientInputDto {}
