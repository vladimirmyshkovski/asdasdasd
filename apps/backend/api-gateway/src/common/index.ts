import config from './configs/config';
import {
  getClientsOptions,
  getGRPCOptions,
  getProtoPath,
  getServiceURL,
} from './options';
export const defaultErrorMessage = `Something's wrong!`;
export {
  config,
  getServiceURL,
  getProtoPath,
  getGRPCOptions,
  getClientsOptions,
};
