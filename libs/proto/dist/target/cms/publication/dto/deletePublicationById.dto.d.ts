import { DeletePublicationByIdRequest } from '../publication.pb';
export declare class DeletePublicationByIdRequestDto implements DeletePublicationByIdRequest {
    id: string;
    readonly isDeleted: boolean;
}
