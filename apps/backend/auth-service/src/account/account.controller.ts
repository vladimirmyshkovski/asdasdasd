import { Controller } from '@nestjs/common';
import {
  AuthServiceController,
  AuthServiceControllerMethods,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
} from '@kvads/proto/src/target/auth/auth.pb';
import { AccountService } from './account.service';

@Controller()
@AuthServiceControllerMethods()
export class AccountController implements AuthServiceController {
  constructor(private readonly accountService: AccountService) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    return await this.accountService.getCurrentAccount(request);
  }
}
