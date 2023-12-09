import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcrypt';
import { SecurityConfig } from '../../common/configs/config.interface';

@Injectable()
export class PasswordProvider {
  constructor(private configService: ConfigService) {}

  get bcryptSaltRounds(): string | number {
    const securityConfig = this.configService.get<SecurityConfig>(
      'security',
    ) as SecurityConfig;
    const saltOrRounds = securityConfig.bcryptSaltOrRound;

    return Number.isInteger(Number(saltOrRounds))
      ? Number(saltOrRounds)
      : saltOrRounds;
  }

  async validatePassword(payload: {
    password: string;
    hashedPassword: string;
  }): Promise<boolean> {
    const { password, hashedPassword } = payload;
    return await compare(password, hashedPassword);
  }

  async hashPassword(payload: { password: string }): Promise<string> {
    const { password } = payload;
    return await hash(password, this.bcryptSaltRounds);
  }
}
