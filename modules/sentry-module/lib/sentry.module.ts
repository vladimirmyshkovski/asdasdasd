import { Module } from "@nestjs/common";

@Module({
  imports: [],
  controllers: [],
  providers: [],
  exports: [],
})
export class SentryModule {
  static forRoot(options: any): any {
    return {
      module: SentryModule,
      global: true,
    };
  }
}
