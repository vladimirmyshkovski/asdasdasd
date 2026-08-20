import { IsDate, IsEnum, IsInt, IsString } from 'class-validator';
import { ProxySubType } from './proxy-sub-type.enum';
import { ProxyProviderName } from '../providers/proxy-provider.enum';

/**
 * Runtime proxy slot — what `telegram-service` uses to connect via GramJS.
 * Stored in Redis with TTL = stickyDurationMinutes * 60.
 */
export class ProxySlot {
  @IsString()
  id!: string;

  @IsString()
  organizationId!: string;

  @IsEnum(ProxyProviderName)
  providerName!: ProxyProviderName;

  @IsString()
  host!: string;

  @IsInt()
  port!: number;

  @IsString()
  username!: string;

  @IsString()
  password!: string;

  @IsEnum(ProxySubType)
  proxySubType!: ProxySubType;

  @IsString()
  countryCode!: string;

  @IsString()
  stickySessionId!: string;

  @IsDate()
  allocatedAt!: Date;

  @IsDate()
  expiresAt!: Date;
}
