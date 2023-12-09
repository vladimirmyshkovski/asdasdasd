import { transports as wTransports } from "winston";
export declare const getExceptionHandlers: () => wTransports.FileTransportInstance[];
export declare const getRejectionHandlers: () => wTransports.FileTransportInstance[];
