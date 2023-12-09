import { transports as wTransports } from 'winston';

export const getExceptionHandlers = () => {
  if (process.env.NODE_ENV === 'production') {
    return [];
  }
  const exceptionsFileTransport = new wTransports.File({
    filename: 'exceptions.log',
  });
  return [exceptionsFileTransport];
};

export const getRejectionHandlers = () => {
  if (process.env.NODE_ENV === 'production') {
    return [];
  }
  const rejectionsFileTransport = new wTransports.File({
    filename: 'rejections.log',
  });
  return [rejectionsFileTransport];
};
