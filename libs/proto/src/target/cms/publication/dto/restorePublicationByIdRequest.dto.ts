import { RestorePublicationByIdRequest } from "../publication.pb";

export class RestorePublicationByIdRequestDto implements RestorePublicationByIdRequest {
  organizationId?: string;

  id: string;
  readonly isDeleted: boolean = false;
}
