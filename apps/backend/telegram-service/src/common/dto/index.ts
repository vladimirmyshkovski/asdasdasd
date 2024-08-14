export class GetClientInputOptionsDto {
  connectionRetries: number;
}

export class GetClientInputDto {
  stringSession: string; // StringSession;
  apiId: number;
  apiHash: string;
  options: GetClientInputOptionsDto;
}

export class SetClientInputDto extends GetClientInputDto {}
