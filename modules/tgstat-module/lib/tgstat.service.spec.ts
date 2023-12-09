// import { HttpModule } from '@nestjs/axios';
// import { ConfigService, ConfigModule } from '@nestjs/config';
// import { Test, TestingModule } from '@nestjs/testing';
import { ModuleMocker, MockFunctionMetadata } from 'jest-mock';
// import { getPostInfoResponse } from './seed';
// import { config } from './common';
// import { TGStatService } from './tgstat.service';

const moduleMocker = new ModuleMocker(global);

console.log('moduleMocker', moduleMocker);
/*
describe('TGStatService', () => {
  let service: TGStatService;
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [
        HttpModule.registerAsync({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => ({
            timeout: configService.get('HTTP_TIMEOUT') || 5000,
            maxRedirects: configService.get('HTTP_MAX_REDIRECTS') || 5,
          }),
          inject: [ConfigService],
        }),
        ConfigModule.forRoot({ isGlobal: true, load: [config] }),
      ],
      providers: [TGStatService, ConfigService],
      exports: [TGStatService],
    })
      .useMocker((token) => {
        if (token === TGStatService) {
          return;
        }
        if (typeof token === 'function') {
          const mockMetadata = moduleMocker.getMetadata(
            token,
          ) as MockFunctionMetadata<any, any>;
          const Mock = moduleMocker.generateFromMetadata(mockMetadata);
          return new Mock();
        }
      })
      .compile();

    service = app.get<TGStatService>(TGStatService);
  });

  it(`should be defined`, async () => {
    expect(service).toBeDefined();
  });

  it(`getPostInfo`, async () => {
    const postId = '';
    const response = await service.getPostInfo({ postId });
    expect(response).toEqual(getPostInfoResponse);
  });
});
*/
