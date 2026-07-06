import {
  BadGatewayException,
  Body,
  Controller,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { JwtUser } from '@auth/decorators/jwt.decorator';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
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
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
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
  async updateAccount(
    @Body() body: UpdateAccountRequestDto,
  ): Promise<UpdateAccountResponseDto> {
    const { success, error } = await this.accountService.updateAccount(body);
    if (success) return { success };
    if (error) throw getAccountServiceError(error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }
}
