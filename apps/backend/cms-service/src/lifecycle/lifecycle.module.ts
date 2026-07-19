import { Global, Module } from '@nestjs/common';
import { LifecycleLogSubscriber } from './lifecycle.subscriber';

@Global()
@Module({
  providers: [LifecycleLogSubscriber],
})
export class LifecycleModule {}
