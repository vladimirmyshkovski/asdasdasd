import { Module } from "@nestjs/common";
import { NovuService } from "./novu.service";

@Module({
  providers: [NovuService],
  exports: [NovuService],
})
export class NovuModule {
  static forRoot(options: any): any {
    return {
      module: NovuModule,
      providers: [
        {
          provide: "NOVU_OPTIONS",
          useValue: options,
        },
        NovuService,
      ],
      exports: [NovuService],
      global: true,
    };
  }
}
