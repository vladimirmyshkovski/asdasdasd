import { CacheStore } from '@nestjs/cache-manager';
//import { ConfigService } from '@nestjs/config';
import CacheStoreFactory from './cache.store.factory';
import { memoryStore } from 'cache-manager/dist/stores/memory';

export default class MemoryStoreFactory implements CacheStoreFactory {
  public async create(): Promise<CacheStore> {
    return memoryStore();
  }
}
