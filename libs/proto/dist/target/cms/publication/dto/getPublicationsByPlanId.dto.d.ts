import { GetPublicationsByPlanIdErrorResponse, PublicationServiceErrorCode, GetPublicationsByPlanIdRequest, GetPublicationsByPlanIdResponse, PublicationActionOrder } from '../publication.pb';
declare class PlanDto {
    id: string;
}
export declare class GetPublicationsByPlanIdInputDto {
    planId: string;
    offset: number | undefined;
    limit: number | undefined;
}
export declare class GetPublicationsByPlanIdRequestDto extends GetPublicationsByPlanIdInputDto implements GetPublicationsByPlanIdRequest {
    planId: string;
    offset: number | undefined;
    limit: number | undefined;
}
export declare class GetPublicationsByPlanIdOutputDto {
    id: string;
    plan: PlanDto | undefined;
    startDate: string;
    endDate: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published' | string;
    orders: PublicationActionOrder[];
}
export declare class GetPublicationsByPlanIdSuccessResponseDto {
    publications: GetPublicationsByPlanIdOutputDto[];
}
export declare class GetPublicationsByPlanIdErrorResponseDto implements GetPublicationsByPlanIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export declare class GetPublicationsByPlanIdResponseDto implements GetPublicationsByPlanIdResponse {
    success?: GetPublicationsByPlanIdSuccessResponseDto;
    error?: GetPublicationsByPlanIdErrorResponseDto;
}
export {};
