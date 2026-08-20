import { IsInt, IsString } from 'class-validator';

export class TrafficStats {
  @IsString()
  slotId!: string;

  @IsInt()
  bytesSent!: number;

  @IsInt()
  bytesReceived!: number;

  /**
   * Cost in USD (estimate; provider-side calculation differs per provider).
   */
  estimatedCostUsd!: number;
}
