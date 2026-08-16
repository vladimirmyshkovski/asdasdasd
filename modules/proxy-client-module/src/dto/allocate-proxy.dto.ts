import { IsEnum, IsInt, IsOptional, IsString, Min, Max } from 'class-validator';
import { ProxySubType } from './proxy-sub-type.enum';
import { ProxyProviderName } from '../providers/proxy-provider.enum';

export class AllocateProxyInput {
  @IsString()
  organizationId!: string;

  @IsString()
  countryCode!: string;

  @IsEnum(ProxySubType)
  proxySubType!: ProxySubType;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(1440)
  stickyDurationMinutes?: number;

  @IsOptional()
  @IsEnum(ProxyProviderName)
  preferredProvider?: ProxyProviderName;
}
