import { Controller, Get, Param } from '@nestjs/common';
import { PexelsService } from './pexels.service';
import { PexelsResponseDto, PexelsRequestDto } from './dto';

@Controller('image')
export class PexelsController {
  constructor(private readonly imageService: PexelsService) {}

  @Get()
  async get(@Param() params: PexelsRequestDto): Promise<PexelsResponseDto> {
    return await this.imageService.searchImage(params);
  }
}
