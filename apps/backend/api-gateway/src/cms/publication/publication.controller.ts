import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
} from '@kvads/proto/dist/target/cms/publication/dto';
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
    const { success, error } = await this.publicationService.getPublicationById(
      request,
    );
    if (success) {
      return { success };
    }
    throw new BadRequestException();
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
    return { success: { id: '' } };
  }
}
