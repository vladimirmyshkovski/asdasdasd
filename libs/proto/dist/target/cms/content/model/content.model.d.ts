import type { Content } from '../../cms.interfaces';
import { CreateContentRequest } from '../content.pb';
export declare class ContentModel implements Content {
    id: string;
    raw: string;
    versionId: string;
    createdAt: Date;
    updatedAt: Date;
    isDeleted: boolean;
}
export declare class CreateContentInput implements CreateContentRequest {
    raw: string;
    versionId: string;
}
