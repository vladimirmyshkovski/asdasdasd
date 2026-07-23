import { Injectable, PipeTransform } from '@nestjs/common';

/**
 * Convert query string values to numbers. NestJS's class-transformer
 * implicit conversion is unreliable when paired with @IsOptional +
 * class-validator, so this pipe handles the conversion explicitly.
 *
 * Apply via @Query(new NumericQueryPipe()) — input is the raw req.query
 * object, output is the same shape with each value coerced through
 * Number(). Non-numeric strings are preserved (validation rejects them
 * downstream if needed).
 */
@Injectable()
export class NumericQueryPipe implements PipeTransform {
  transform(value: Record<string, unknown>): Record<string, unknown> {
    if (!value || typeof value !== 'object') return value;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'string' && v !== '' && !isNaN(Number(v))) {
        out[k] = Number(v);
      } else {
        out[k] = v;
      }
    }
    return out;
  }
}
