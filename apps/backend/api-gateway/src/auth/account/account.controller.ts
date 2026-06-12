import {
  BadGatewayException,
  Body,
  Controller,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt.guard';
import { JwtUser } from '../decorators/jwt.decorator';
import { AccountService } from './account.service';
import {
  GetCurrentAccountRequestDto,
  GetCurrentAccountResponseDto,
  UpdateAccountRequestDto,
  UpdateAccountResponseDto,
} from './dto';
import { getAccountServiceError } from './account.helper';

@Controller('auth/account')
@ApiTags('auth/account')
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @ApiOkResponse({
    description: 'Get current authenticated account',
    type: GetCurrentAccountResponseDto,
  })
  async getCurrentAccount(
    @JwtUser() user: { token: string; account: string },
  ): Promise<GetCurrentAccountResponseDto> {
    const request: GetCurrentAccountRequestDto = { authToken: user.token };
    const { success, error } =
      await this.accountService.getCurrentAccount(request);
    if (success) return { success };
    if (error) throw getAccountServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  @Patch()
  @ApiOkResponse({
    description: 'Update current authenticated account',
    type: UpdateAccountResponseDto,
  })
  async updateAccount(
    @JwtUser() user: { token: string; account: string },
    @Body() body: Omit<UpdateAccountRequestDto, 'authToken'>,
  ): Promise<UpdateAccountResponseDto> {
    const request: UpdateAccountRequestDto = {
      ...body,
      authToken: user.token,
    };
    const { success, error } = await this.accountService.updateAccount(request);
    if (success) return { success };
    if (error) throw getAccountServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }
}
