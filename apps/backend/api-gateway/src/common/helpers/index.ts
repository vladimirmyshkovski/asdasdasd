import { firstValueFrom, Observable } from 'rxjs';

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
