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
import { configureHttpClient, mapAxiosError } from '../factories/http.factory';
import { ProviderError } from '../errors/provider-error';

interface IPRoyalSlotResponse {
  host: string;
  port: number;
  username: string;
  password: string;
  session_id: string;
  country: string;
  expires_at: string;
}

type IPRoyalRotateResponse = IPRoyalSlotResponse;

interface IPRoyalTrafficResponse {
  bytes_sent: number;
  bytes_received: number;
}

@Injectable()
export class IPRoyalProvider implements ProxyProvider {
  public readonly name = ProxyProviderName.IPRoyal;
  public readonly supportedSubTypes: readonly ProxySubType[] = [
    ProxySubType.Residential,
    ProxySubType.ISP,
  ];

  private readonly logger = new Logger(IPRoyalProvider.name);
  private configured = false;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {
    const apiKey = this.config.get<string>('iproyal.apiKey');
    const baseUrl = this.config.get<string>('iproyal.baseUrl');
    if (!apiKey || !baseUrl) {
      this.logger.warn(
        'IPRoyalProvider: iproyal.apiKey or iproyal.baseUrl not configured — provider disabled',
      );
      return;
    }
    this.configured = true;
    configureHttpClient(this.http, {
      baseURL: baseUrl,
      apiKey,
      authHeader: 'bearer',
    });
  }

  private ensureConfigured(): void {
    if (!this.configured) {
      throw new ProviderError(
        'IPRoyalProvider not configured: set IPROYAL_API_KEY and IPROYAL_BASE_URL',
      );
    }
  }

  async allocateSlot(input: AllocateSlotInput): Promise<ProxySlotCredentials> {
    this.ensureConfigured();
    try {
      const { data } = await firstValueFrom(
        this.http.get<IPRoyalSlotResponse>('/v1/proxy/allocate', {
          params: {
            country: input.countryCode.toLowerCase(),
            type: input.proxySubType.toLowerCase(),
            sticky_time: input.stickyDurationMinutes,
          },
        }),
      );
      return this.toCredentials(input, data);
    } catch (err) {
      const mapped = mapAxiosError(err);
      throw new ProviderError(`IPRoyal allocate failed: ${mapped.message}`, {
        statusCode: mapped.statusCode,
        raw: mapped.raw,
      });
    }
  }

  async releaseSlot(sessions: ProviderSessionRef): Promise<void> {
    if (!this.configured) {
      return;
    }
    try {
      await firstValueFrom(
        this.http.post('/v1/proxy/release', {
          session_id: sessions.stickySessionId,
        }),
      );
    } catch (err) {
      const mapped = mapAxiosError(err);
      this.logger.warn(
        `IPRoyal release failed (best-effort): ${mapped.message}`,
      );
    }
  }

  async rotateIp(
    sessions: ProviderSessionRef,
    input: AllocateSlotInput,
  ): Promise<ProxySlotCredentials> {
    this.ensureConfigured();
    try {
      const { data } = await firstValueFrom(
        this.http.post<IPRoyalRotateResponse>('/v1/proxy/rotate', {
          session_id: sessions.stickySessionId,
        }),
      );
      return this.toCredentials(input, data);
    } catch (err) {
      const mapped = mapAxiosError(err);
      throw new ProviderError(`IPRoyal rotate failed: ${mapped.message}`, {
        statusCode: mapped.statusCode,
        raw: mapped.raw,
      });
    }
  }

  async getTrafficStats(
    sessions: ProviderSessionRef,
  ): Promise<ProviderTrafficStatsRaw> {
    this.ensureConfigured();
    try {
      const { data } = await firstValueFrom(
        this.http.get<IPRoyalTrafficResponse>('/v1/proxy/traffic', {
          params: { session_id: sessions.stickySessionId },
        }),
      );
      return {
        bytesSent: data.bytes_sent,
        bytesReceived: data.bytes_received,
      };
    } catch (err) {
      const mapped = mapAxiosError(err);
      throw new ProviderError(
        `IPRoyal traffic stats failed: ${mapped.message}`,
        { statusCode: mapped.statusCode, raw: mapped.raw },
      );
    }
  }

  private toCredentials(
    input: AllocateSlotInput,
    r: IPRoyalSlotResponse,
  ): ProxySlotCredentials {
    const expires = new Date(r.expires_at);
    if (Number.isNaN(expires.getTime())) {
      expires.setTime(Date.now() + input.stickyDurationMinutes * 60_000);
    }
    return {
      host: r.host,
      port: r.port,
      username: r.username,
      password: r.password,
      stickySessionId: r.session_id,
      countryCode: r.country ?? input.countryCode,
      proxySubType: input.proxySubType,
      expiresAt: expires,
    };
  }
}
