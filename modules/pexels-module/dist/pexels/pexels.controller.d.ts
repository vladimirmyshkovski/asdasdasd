import { PexelsService } from './pexels.service';
import PexelsResponseDto from 'src/dto/pexels.response.dto';
export declare class PexelsController {
    private readonly imageService;
    constructor(imageService: PexelsService);
    getImage(): Promise<PexelsResponseDto | undefined>;
}
