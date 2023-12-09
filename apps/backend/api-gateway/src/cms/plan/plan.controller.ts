import { BadRequestException, Controller, Get, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';

@Controller('plans')
@ApiTags('plans')
export class PlanController {
  /**
   * Get plan by id
   */
  @Get(':id')
  @ApiOkResponse({
    description: 'Get plan by id'
  })
  async getPlanById() {
    throw new BadRequestException('Non implement error');
  }

  /**
   * Create plan
   */
  @Post('create')
  @ApiCreatedResponse({
    description: 'Create plan'
  })
  async createPlan() {
    throw new BadRequestException('Non implement error');
  }
}
