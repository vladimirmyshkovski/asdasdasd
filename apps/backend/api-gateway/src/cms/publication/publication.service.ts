// import { CreateContentRequest, CreateContentResponse } from '../content/content.pb';
// import { CreatePlanRequest, CreatePlanResponse } from '../plan/plan.pb';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  CreatePublicationRequest,
  CreatePublicationResponse,
  GetPublicationByIdRequest,
  GetPublicationByIdResponse,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse,
  PublicationServiceClient,
  PUBLICATION_SERVICE_NAME
} from './publication.pb';

@Injectable()
export class PublicationService implements OnModuleInit {
  private publicationGRPCService: PublicationServiceClient;
  constructor(@Inject(PUBLICATION_SERVICE_NAME) private publicationClient: ClientGrpc) {}

  onModuleInit() {
    this.publicationGRPCService =
      this.publicationClient.getService<PublicationServiceClient>(PUBLICATION_SERVICE_NAME);
  }
  /*
  async createContent(request: CreateContentRequest): Promise<CreateContentResponse> {
    const response = this.publicationGRPCService.createContent(request);
    return firstValueFrom(response);
  }

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const response = this.publicationGRPCService.createPlan(request);
    return firstValueFrom(response);
  }
  */
  async createPublication(request: CreatePublicationRequest): Promise<CreatePublicationResponse> {
    const response = this.publicationGRPCService.createPublication(request);
    return firstValueFrom(response);
  }

  async getPublicationById(
    request: GetPublicationByIdRequest
  ): Promise<GetPublicationByIdResponse> {
    const response = this.publicationGRPCService.getPublicationById(request);
    return firstValueFrom(response);
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequest
  ): Promise<GetPublicationsByPlanIdResponse> {
    const response = this.publicationGRPCService.getPublicationsByPlanId(request);
    return firstValueFrom(response);
  }
}
