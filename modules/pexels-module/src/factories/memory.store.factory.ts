import CacheStoreFactory from './cache.store.factory';
import { createCache } from 'cache-manager';

export default class MemoryStoreFactory implements CacheStoreFactory {
  public async create(): Promise<any> {
    return createCache();
  }
}
