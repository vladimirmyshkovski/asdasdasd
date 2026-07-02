import { Observable, firstValueFrom } from 'rxjs';

export async function parseGRPCResponse<T>(
  response: T | Promise<T> | Observable<T>,
): Promise<T> {
  let res: Promise<T>;
  if (response instanceof Promise) {
    res = response;
  } else if (response instanceof Observable) {
    res = firstValueFrom(response);
  } else {
    res = new Promise(() => response);
  }
  return res;
}

export function toEdgedbDate(date: Date): string {
  return date.toISOString();
}

export function fromEdgedbDatetoUTC(datetimeStr: string): number {
  const dateStr = datetimeStr.substring(0, datetimeStr.indexOf('T'));
  const year = Number(dateStr.substring(0, dateStr.indexOf('-')));
  const month = Number(
    dateStr.substring(dateStr.indexOf('-') + 1, dateStr.lastIndexOf('-')),
  );
  const day = Number(dateStr.substring(dateStr.lastIndexOf('-') + 1));
  return Date.UTC(year, month - 1, day);
}

export {
  buildPlatformChannelUrl,
  PlatformChannelRef,
} from './platform-channel-url';
