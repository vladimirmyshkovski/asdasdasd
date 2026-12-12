import {
  BadGatewayException,
  Controller,
  Get,
  NotImplementedException,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { JwtUser } from '@auth/decorators/jwt.decorator';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { AccountService } from './account.service';
import {
  GetCurrentAccountRequestDto,
  GetCurrentAccountResponseDto,
  UpdateAccountResponseDto,
} from './dto';
import { getAccountServiceError } from './account.helper';

@Controller('auth/account')
@ApiTags('auth/account')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Get current authenticated account',
    description:
      'Returns the Account entity of the caller. The token from ' +
      'the JWT (resolved by JwtAuthGuard) is forwarded to auth-service.',
  })
  @ApiOkResponse({
    description: 'Get current authenticated account',
    type: GetCurrentAccountResponseDto,
  })
  async getCurrentAccount(
    @JwtUser() user: JwtUserPayload,
  ): Promise<GetCurrentAccountResponseDto> {
    const request: GetCurrentAccountRequestDto = { authToken: user.token };
    const { success, error } =
      await this.accountService.getCurrentAccount(request);
    if (success) return { success };
    if (error) throw getAccountServiceError(error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  @Patch()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Update current authenticated account',
    description:
      'Patches the Account entity of the caller. The token from ' +
      'the JWT is forwarded to auth-service.',
  })
  @ApiOkResponse({
    description: 'Update current authenticated account',
    type: UpdateAccountResponseDto,
  })
  async updateAccount(): Promise<UpdateAccountResponseDto> {
    // The Account schema stores neither name nor avatarUrl, so the RPC is
    // UNIMPLEMENTED; report it instead of returning a fake success.
    throw new NotImplementedException('Account update is not implemented');
  }
}
