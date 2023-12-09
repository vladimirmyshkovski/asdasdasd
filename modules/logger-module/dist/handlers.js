"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRejectionHandlers = exports.getExceptionHandlers = void 0;
const winston_1 = require("winston");
const getExceptionHandlers = () => {
    if (process.env.NODE_ENV === 'production') {
        return [];
    }
    const exceptionsFileTransport = new winston_1.transports.File({
        filename: 'exceptions.log',
    });
    return [exceptionsFileTransport];
};
exports.getExceptionHandlers = getExceptionHandlers;
const getRejectionHandlers = () => {
    if (process.env.NODE_ENV === 'production') {
        return [];
    }
    const rejectionsFileTransport = new winston_1.transports.File({
        filename: 'rejections.log',
    });
    return [rejectionsFileTransport];
};
exports.getRejectionHandlers = getRejectionHandlers;
