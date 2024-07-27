import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsUUID } from 'class-validator';

import {
  GetTelegramAppsCountByAccountRequest,
  GetTelegramAppsCountByAccountSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class GetTelegramAppsCountByAccountInputDto
  implements GetTelegramAppsCountByAccountRequest
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  account: string;
}

export class GetTelegramAppsCountByAccountRequestDto
  implements GetTelegramAppsCountByAccountRequest
{
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  account: string;
}

export class GetTelegramAppsCountByAccountOutputDto
  implements GetTelegramAppsCountByAccountSuccessResponse
{
  @ApiProperty({ example: 0 })
  @IsNumber()
  count: number;
}

export class GetTelegramAppsCountByAccountResponseDto extends GetTelegramAppsCountByAccountOutputDto {}
