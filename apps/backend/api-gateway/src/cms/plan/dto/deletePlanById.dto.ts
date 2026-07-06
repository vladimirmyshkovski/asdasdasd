import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  DeletePlanByIdErrorResponse,
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  DeletePlanByIdSuccessResponse,
  PlanServiceErrorCode,
} from '@proto/cms/plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  @ApiProperty({
    description: 'Plan ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class DeletePlanByIdSuccessResponseDto implements DeletePlanByIdSuccessResponse {
  @IsUUID()
  id: string;
}

export class DeletePlanByIdErrorResponseDto implements DeletePlanByIdErrorResponse {
  code: PlanServiceErrorCode;

  @IsString()
  message: string;
}

export class DeletePlanByIdResponseDto implements DeletePlanByIdResponse {
  success?: DeletePlanByIdSuccessResponseDto;
  error?: DeletePlanByIdErrorResponseDto;
}
