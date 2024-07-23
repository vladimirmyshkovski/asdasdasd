import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
} from './dto/createPublication.dto';
import {
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
} from './dto/getPublicationById.dto';
import { PublicationService } from './publication.service';

@Controller('cms/publications')
@ApiTags('cms/publications')
export class PublicationController {
  constructor(private readonly publicationService: PublicationService) {}

  /**
   * Get publication by id
   */
  @Get(':id')
  @ApiResponse({
    description: 'Get publication by id',
    type: GetPublicationByIdResponseDto,
  })
  async getPublicationById(
    @Param() request: GetPublicationByIdRequestDto,
  ): Promise<GetPublicationByIdResponseDto> {
    return await this.publicationService.getPublicationById(request);
  }

  /**
   * Create publication
   */
  @Post('create')
  @ApiCreatedResponse({
    description: 'Create publication',
    type: CreatePublicationResponseDto,
  })
  async createPublication(
    @Body() request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    return { id: '' };
  }
}
