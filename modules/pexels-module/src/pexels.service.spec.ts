import { Test, TestingModule } from '@nestjs/testing';
import { PexelsService as PexelsService } from './pexels.service';
import { PexelsModule } from './pexels.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from './config/configuration';
import * as redisStore from 'cache-manager-redis-yet';
import { CacheModule } from '@nestjs/cache-manager';
import { RedisClientOptions } from 'redis';
import { PexelsRequestDto, PexelsResponseDto } from './dto';
import { isNumber, isString } from 'class-validator';

describe('ImageService', () => {
  let imageService: PexelsService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [
        PexelsModule,
        ConfigModule.forRoot({
          load: [configuration],
        }),
        CacheModule.registerAsync<RedisClientOptions>({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => ({
            store: await redisStore.redisStore({
              url: configService.get(configService.get<string>('redis.url')!),
            }),
          }),
          inject: [ConfigService],
        }),
      ],
      controllers: [],
      providers: [PexelsService],
    }).compile();

    imageService = app.get<PexelsService>(PexelsService);
  });

  describe('findImage id', () => {
    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 1,
      from: 0,
      amount: 1,
    };
    it('should return "id"', async () => {
      const response = await imageService.findImage(pexelsRequest);
      //console.log('response', response);
      // console.log('photos', response.photos);
      // console.log('next_page', response.next_page);
      // console.log('prev_page', response.prev_page);
      // console.log('total_results', response.total_results);
      expect(isNumber(response.photos[0].id)).toBe(true);
    });
    it('should throw error', async () => {
      expect(
        (await imageService.findImage(pexelsRequest)).prev_page,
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
      from: 79,
      amount: 1,
    };
    it('should to Be a "String"', async () => {
      expect(
        isString((await imageService.findImage(pexelsRequest)).photos[0].url),
      ).toBe(true);
    });
    it('should to Be a "String"', async () => {
      expect(
        isString((await imageService.findImage(pexelsRequest)).next_page),
      ).toBe(true);
    });
  });

  describe('findImage Origrnal, prev page', () => {
    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 2,
      from: 5,
      amount: 3,
    };
    it('should return "Origrnal"', async () => {
      expect(
        isString(
          (await imageService.findImage(pexelsRequest)).photos[1].src.original,
        ),
      ).toBe(true);
    });
    it('should return "1"', async () => {
      expect(
        isString((await imageService.findImage(pexelsRequest)).prev_page),
      ).toBe(true);
    });
  });

  describe('findImage query can not be empty', () => {
    const error: string =
      'PexelsRequestDto::setQuary: "quary" can not be empty';

    it('should throw error', () => {
      const pexelsRequest: PexelsRequestDto = {
        query: '',
        page: 2,
        from: 0,
        amount: 1,
      };
      console.log(pexelsRequest.query);
      expect(() => {}).toThrow(error);
    });
  });

  describe('findImage page out of range', () => {
    const error: string = `PexelsRequestDto::setPage: "page" must be in 1-${PexelsRequestDto.MAX_IMAGES_COUNT}`;

    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 100,
      from: 0,
      amount: 1,
    };

    it('should throw error', () => {
      expect(() => {
        pexelsRequest;
      }).toThrow(error);
    });
  });

  describe('findImage from out of range', () => {
    const error: string = `PexelsRequestDto::setFrom: "from" must be in 1-${
      PexelsRequestDto.MAX_IMAGES_COUNT - 1
    }`;

    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 2,
      from: 80,
      amount: 1,
    };

    it('should throw error', () => {
      expect(() => {
        pexelsRequest;
      }).toThrow(error);
    });
  });

  describe('findImage from out of range', () => {
    const error: string = `PexelsRequestDto::setAmount: from + amount can not be greater then 1-${PexelsRequestDto.MAX_IMAGES_COUNT}`;

    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 2,
      from: 79,
      amount: 5,
    };

    it('should throw error', () => {
      expect(() => {
        pexelsRequest;
      }).toThrow(error);
    });
  });

  describe('findImage amount out of range', () => {
    const error: string =
      'PexelsRequestDto::setAmount: amount must be positive';

    const pexelsRequest: PexelsRequestDto = {
      query: 'people',
      page: 2,
      from: 79,
      amount: -5,
    };

    it('should throw error', () => {
      expect(() => {
        pexelsRequest;
      }).toThrow(error);
    });
  });
});
