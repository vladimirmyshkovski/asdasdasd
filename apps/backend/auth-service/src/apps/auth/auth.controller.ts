import { Controller } from '@nestjs/common';
import {
  AuthServiceController,
  AuthServiceControllerMethods,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
} from './auth.pb';
import { AuthService } from './auth.service';

@Controller()
@AuthServiceControllerMethods()
export class AuthController implements AuthServiceController {
  constructor(private readonly authService: AuthService) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    return await this.authService.getCurrentUser(request);
  }
}
