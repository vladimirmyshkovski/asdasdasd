import { Cache } from 'cache-manager';
import PexelsResponseDto from '../dto/pexels.response.dto';
import PexelsRequestDto from '../dto/pexels.request.dto';
import { ConfigService } from '@nestjs/config';
export declare class PexelsService {
    private cacheManager;
    private readonly auth_token;
    private static readonly BASE_URL;
    constructor(cacheManager: Cache, configService: ConfigService);
    private sendRequest;
    findImage(pexelsRequest: PexelsRequestDto): Promise<PexelsResponseDto>;
}
