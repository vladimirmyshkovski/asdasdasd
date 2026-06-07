import { Controller } from '@nestjs/common';
import {
  AccountServiceController,
  AccountServiceControllerMethods,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
} from '@kvads/proto/src/target/auth/auth.pb';
import { AuthService } from './auth.service';

@Controller()
@AccountServiceControllerMethods()
export class AuthController implements AccountServiceController {
  constructor(private readonly authService: AuthService) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    return await this.authService.getCurrentAccount(request);
  }
}
