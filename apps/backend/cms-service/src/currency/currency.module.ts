import { Module } from '@nestjs/common';
import { CurrencyDatabaseProvider } from './provider/db.provider';

@Module({
  imports: [],
  providers: [CurrencyDatabaseProvider],
})
export class CurrencyModule {}
