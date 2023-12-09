export default class PexelsResponseDto {
    private images;
    private total_results;
    private prev_page?;
    private next_page?;
    addImage(pexelsImage: PexelsImage): void;
    getImage(index: number): PexelsImage;
    getArrayImages(): Array<PexelsImage>;
    setTotalResults(total: number): void;
    getTotalResults(): number;
    setPrevPage(prev: number): void;
    getPrevPage(): number;
    setNextPage(next: number): void;
    getNextPage(): number;
}
export declare class PexelsImage {
    constructor(raw: any);
    id: number;
    width: number;
    height: number;
    url: string;
    src: ImageSrc;
    alt: string;
}
export declare class ImageSrc {
    constructor(raw: any);
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
}
