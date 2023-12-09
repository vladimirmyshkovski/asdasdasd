import { HttpService } from '@nestjs/axios';
import { GetChannelInfoRequestDto, GetChannelInfoResponseDto, GetChannelStatRequestDto, GetChannelStatResponseDto, AddChannelRequestDto, AddChannelResponseDto, GetPostStatRequestDto, GetPostStatResponseDto, GetPostInfoRequestDto, GetPostInfoResponseDto } from './dto';
export declare class TGStatService {
    private readonly httpService;
    token: string;
    private readonly logger;
    constructor(httpService: HttpService);
    addChannel(request: AddChannelRequestDto): Promise<AddChannelResponseDto>;
    getChannelInfo(request: GetChannelInfoRequestDto): Promise<GetChannelInfoResponseDto>;
    getChannelStat(request: GetChannelStatRequestDto): Promise<GetChannelStatResponseDto>;
    getPostInfo(request: GetPostInfoRequestDto): Promise<GetPostInfoResponseDto>;
    getPostStat(request: GetPostStatRequestDto): Promise<GetPostStatResponseDto>;
}
