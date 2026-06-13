import { Observable } from "rxjs";
export declare function parseGRPCResponse<T>(response: T | Promise<T> | Observable<T>): Promise<T>;
