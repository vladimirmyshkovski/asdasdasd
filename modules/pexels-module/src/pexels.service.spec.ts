import { Test, TestingModule } from '@nestjs/testing';
import { PexelsService as PexelsService } from './pexels.service';
import { PexelsModule } from './pexels.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from './config/configuration';
import { CacheModule, CacheStore } from '@nestjs/cache-manager';
import { RedisClientOptions } from 'redis';
import { PexelsRequestDto, PexelsResponseDto } from './dto';
import { isNumber, isString } from 'class-validator';
import { check } from 'tcp-port-used';
import CacheStoreFactory from './factories/cache.store.factory';
import RedisStoreFactory from './factories/redis.store.factory';
import MemoryStoreFactory from './factories/memory.store.factory';

function parseRedisSocket(url: string): {
  host: string;
  port: number;
} {
  const host = url.substring(url.lastIndexOf('/') + 1, url.lastIndexOf(':'));
  const port = url.substring(url.lastIndexOf(':') + 1);
  return { host, port: Number(port) };
}

async function getCacheStore(
  configService: ConfigService,
): Promise<CacheStore> {
  let cacheStoreFactory: CacheStoreFactory;

  const redisSocket = parseRedisSocket(configuration().redis.url);

  if (await check(redisSocket.port, redisSocket.host)) {
    cacheStoreFactory = new RedisStoreFactory();
  } else cacheStoreFactory = new MemoryStoreFactory();

  return await cacheStoreFactory.create(configService);
}

describe('ImageService', () => {
  let pexelsService: PexelsService;

  beforeEach(async () => {
    //const store = memoryStore();
    const app: TestingModule = await Test.createTestingModule({
      imports: [
        PexelsModule,
        ConfigModule.forRoot({
          load: [configuration],
        }),
        CacheModule.registerAsync<RedisClientOptions>({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => ({
            store: await getCacheStore(configService),
          }),
          inject: [ConfigService],
        }),
      ],
      controllers: [],
      providers: [PexelsService],
    }).compile();

    pexelsService = app.get<PexelsService>(PexelsService);
  });

  describe('findImage id', () => {
    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 1,
      begin: 0,
      end: 1,
    };

    it('should return "id"', async () => {
      const { photos } = await pexelsService.searchImage(pexelsRequest);
      const photo = photos[0];
      //console.log('photo', photo);
      //console.log('response', response);
      // console.log('photos', response.photos);
      // console.log('next_page', response.next_page);
      // console.log('prev_page', response.prev_page);
      // console.log('total_results', response.total_results);
      expect(isNumber(photo.id)).toBe(true);
    });

    it('should throw error', async () => {
      expect(
        (await pexelsService.searchImage(pexelsRequest)).prev_page,
      ).toBeUndefined();
    });

    const badDto: PexelsResponseDto = new PexelsResponseDto();

    it('should throw error', () => {
      expect(badDto.next_page).toBeUndefined();
    });

    it('should throw error', () => {
      expect(badDto.next_page).toBeUndefined();
    });

    it('should throw error', () => {
      expect(badDto.photos).toBeUndefined();
    });
  });

  describe('findImage Url, next page', () => {
    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 2,
      begin: 79,
      end: 80,
    };

    it('should to Be a "String"', async () => {
      const { photos } = await pexelsService.searchImage(pexelsRequest);
      const photo = photos[0];
      expect(isString(photo.url)).toBe(true);
    });

    it('should to Be a "String"', async () => {
      const { next_page } = await pexelsService.searchImage(pexelsRequest);
      expect(isString(next_page)).toBe(true);
    });
  });

  describe('findImage Origrnal, prev page', () => {
    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 2,
      begin: 5,
      end: 8,
    };

    it('should return "Origrnal"', async () => {
      const { photos } = await pexelsService.searchImage(pexelsRequest);
      const photo = photos[0];
      expect(isString(photo.src.original)).toBe(true);
    });

    it('should return "1"', async () => {
      const { prev_page } = await pexelsService.searchImage(pexelsRequest);
      expect(isString(prev_page)).toBe(true);
    });

    it('should return "3"', async () => {
      const { photos } = await pexelsService.searchImage(pexelsRequest);
      expect(photos.length).toBe(3);
    });
  });

  describe('findImage from out of range', () => {
    // const error: string = `PexelsRequestDto::setFrom: "from" must be in 1-${
    //   PexelsRequestDto.MAX_IMAGES_COUNT - 1
    // }`;

    it.skip('should throw error', () => {
      expect(() => {
        const pexelsRequest: PexelsRequestDto = {
          query: 'people',
          page: 2,
          begin: 80,
          end: 81,
        };
        pexelsRequest;
      }).toThrow();
    });
  });

  describe('findImage from out of range', () => {
    // const error: string = `PexelsRequestDto::setend: from + end can not be greater then 1-${PexelsRequestDto.MAX_IMAGES_COUNT}`;

    it.skip('should throw error', () => {
      expect(() => {
        const pexelsRequest: PexelsRequestDto = {
          query: 'people',
          page: 2,
          begin: 79,
          end: 84,
        };
        pexelsRequest;
      }).toThrow();
    });
  });

  describe('findImage end out of range', () => {
    // const error: string = 'PexelsRequestDto::setend: end must be positive';

    it.skip('should throw error', () => {
      expect(() => {
        const pexelsRequest: PexelsRequestDto = {
          query: 'people',
          page: 2,
          begin: 79,
          end: 74,
        };
        pexelsRequest;
      }).toThrow();
    });
  });

  describe('json to PexelsRequestDto', () => {
    // const error: string = 'PexelsRequestDto::setend: end must be positive';

    const raw: JSON = JSON.parse(
      `{ "query": "people", "page": 2, "begin": 79, "end": 74 }`,
    );

    it('should Be Instance Of PexelsRequestDto', () => {
      const res: PexelsRequestDto = pexelsService.parseContent(raw);
      expect(res).toBeInstanceOf(PexelsRequestDto);
    });
  });
});
