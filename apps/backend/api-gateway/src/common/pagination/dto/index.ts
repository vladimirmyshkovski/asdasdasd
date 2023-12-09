import { ApiProperty } from '@nestjs/swagger';

export class PaginationQueryDto {
  @ApiProperty({
    required: false,
    minimum: 1,
    maximum: 10000,
    title: 'Page',
    exclusiveMaximum: true,
    exclusiveMinimum: true,
    format: 'int32',
    default: 1,
    description: 'Page',
  })
  page?: number;

  @ApiProperty({
    required: false,
    minimum: 1,
    maximum: 100,
    title: 'Page size',
    exclusiveMaximum: true,
    exclusiveMinimum: true,
    format: 'int32',
    default: 10,
    description: 'Page size',
  })
  pageSize?: number;
}
