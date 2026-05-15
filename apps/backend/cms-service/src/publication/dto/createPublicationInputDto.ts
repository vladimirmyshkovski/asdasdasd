export declare class CreatePublicationRequestDto{
    planId: string;
    contentId: string;
    channelId: string | undefined;
    postId: string | undefined;
    startDate?: string;
    endDate?: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published';
}
export declare class CreatePublicationInputDto {
    planId: string;
    contentId: string;
    channelId: string | undefined;
    postId: string | undefined;
    startDate?: string;
    endDate?: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published';
}