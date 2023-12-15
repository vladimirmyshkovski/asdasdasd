import { Inject } from '@nestjs/common';

export const LOGGER_CONFIG_KEY = 'logger-config-key';
export const InjectLoggerConfig = (): ParameterDecorator =>
  Inject(LOGGER_CONFIG_KEY);
