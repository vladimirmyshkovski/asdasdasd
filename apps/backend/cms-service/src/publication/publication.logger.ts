// import { newLogger } from '@kvads/logger-module/dist';
import { ConsoleLogger } from '@nestjs/common';

export const logger = new ConsoleLogger('PublicationService');
