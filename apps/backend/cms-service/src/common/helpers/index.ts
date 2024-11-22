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
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDay();
  return `${year}-${day < 10 ? '0' + day : day}-${
    month < 10 ? '0' + month : month
  }T00:00:00-00:00`;
}
