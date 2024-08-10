import config from './configs/config';
import { transport } from './transport';
import {
  EmailServiceConfig,
  SMSServiceConfig,
} from './configs/config.interface';
import { options } from './options';
import { edgedbClient } from './clients';
export {
  config,
  transport,
  options,
  EmailServiceConfig,
  SMSServiceConfig,
  edgedbClient,
};
