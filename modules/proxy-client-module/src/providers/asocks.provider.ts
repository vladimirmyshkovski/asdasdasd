import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import {
  ProxyProvider,
  AllocateSlotInput,
  ProxySlotCredentials,
  ProviderSessionRef,
  ProviderTrafficStatsRaw,
} from './proxy-provider.interface';
import { ProxyProviderName } from './proxy-provider.enum';
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import {
  configureHttpClient,
  mapAxiosError,
} from '../factories/http.factory';
import { ConfigurationError } from '../errors/configuration-error';
import { ProviderError } from '../errors/provider-error';

interface ASocksSlotResponse {
  host: string;
  port: number;
  user: string;
  pass: string;
  sticky_id: string;
  expires_at: string; // ISO
}

interface ASocksRotateResponse extends ASocksSlotResponse {}

interface ASocksTrafficResponse {
  bytes_sent: number;
  bytes_received: number;
}

@Injectable()
export class ASocksProvider implements ProxyProvider {
  public readonly name = ProxyProviderName.ASocks;
  public readonly supportedSubTypes: readonly ProxySubType[] = [
    ProxySubType.Residential,
    ProxySubType.Mobile,
  ];

  private readonly logger = new Logger(ASocksProvider.name);

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {
    const apiKey = this.config.get<string>('asocks.apiKey');
    const baseUrl = this.config.get<string>('asocks.baseUrl');
    if (!apiKey || !baseUrl) {
      throw new ConfigurationError(
        'ASocksProvider: asocks.apiKey and asocks.baseUrl must be configured',
      );
    }
    configureHttpClient(this.http, {
      baseURL: baseUrl,
      apiKey,
      authHeader: 'x-api-key',
    });
  }

  async allocateSlot(
    input: AllocateSlotInput,
  ): Promise<ProxySlotCredentials> {
    try {
      const { data } = await firstValueFrom(
        this.http.post<ASocksSlotResponse>('/proxy/allocate', {
          country: input.countryCode,
          type: input.proxySubType.toLowerCase(),
          sticky_time: input.stickyDurationMinutes,
        }),
      );
      return this.toCredentials(input, data);
    } catch (err) {
      const mapped = mapAxiosError(err);
      throw new ProviderError(
        `ASocks allocate failed: ${mapped.message}`,
        { statusCode: mapped.statusCode, raw: mapped.raw },
      );
    }
  }

  async releaseSlot(sessions: ProviderSessionRef): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post('/proxy/release', {
          sticky_id: sessions.stickySessionId,
        }),
      );
    } catch (err) {
      const mapped = mapAxiosError(err);
      this.logger.warn(
        `ASocks release failed (best-effort): ${mapped.message}`,
      );
      // release is best-effort — Redis TTL will eventually clean up
    }
  }

  async rotateIp(
    sessions: ProviderSessionRef,
    input: AllocateSlotInput,
  ): Promise<ProxySlotCredentials> {
    try {
      const { data } = await firstValueFrom(
        this.http.post<ASocksRotateResponse>('/proxy/rotate', {
          sticky_id: sessions.stickySessionId,
        }),
      );
      return this.toCredentials(input, data);
    } catch (err) {
      const mapped = mapAxiosError(err);
      throw new ProviderError(
        `ASocks rotate failed: ${mapped.message}`,
        { statusCode: mapped.statusCode, raw: mapped.raw },
      );
    }
  }

  async getTrafficStats(
    sessions: ProviderSessionRef,
  ): Promise<ProviderTrafficStatsRaw> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<ASocksTrafficResponse>('/proxy/traffic', {
          params: { sticky_id: sessions.stickySessionId },
        }),
      );
      return {
        bytesSent: data.bytes_sent,
        bytesReceived: data.bytes_received,
      };
    } catch (err) {
      const mapped = mapAxiosError(err);
      throw new ProviderError(
        `ASocks traffic stats failed: ${mapped.message}`,
        { statusCode: mapped.statusCode, raw: mapped.raw },
      );
    }
  }

  private toCredentials(
    input: AllocateSlotInput,
    r: ASocksSlotResponse,
  ): ProxySlotCredentials {
    const expires = new Date(r.expires_at);
    if (Number.isNaN(expires.getTime())) {
      // Fallback: derive from stickyDurationMinutes
      expires.setTime(
        Date.now() + input.stickyDurationMinutes * 60_000,
      );
    }
    return {
      host: r.host,
      port: r.port,
      username: r.user,
      password: r.pass,
      stickySessionId: r.sticky_id,
      countryCode: input.countryCode,
      proxySubType: input.proxySubType,
      expiresAt: expires,
    };
  }
}
