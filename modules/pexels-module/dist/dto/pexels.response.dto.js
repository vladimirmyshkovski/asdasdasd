"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageSrc = exports.PexelsImage = void 0;
class PexelsResponseDto {
    constructor() {
        this.images = [];
    }
    addImage(pexelsImage) {
        if (pexelsImage == null)
            throw new Error('PexelsResponseDto::addImage: "pexelsImage" can not be null');
        this.images.push(pexelsImage);
    }
    getImage(index) {
        if (this.images.length == 0)
            throw new Error('PexelsResponseDto::getImage: there are no images');
        if (index == null)
            throw new Error('PexelsResponseDto::getImage: "index" can not be null');
        if (index < 0 || index >= this.images.length)
            throw new Error('PexelsResponseDto::getImage: index out of range');
        return this.images[index];
    }
    getArrayImages() {
        return this.images.slice();
    }
    setTotalResults(total) {
        if (total == null)
            throw new Error('PexelsResponseDto::setTotalResults: "total" can not be null');
        if (total < 0)
            throw new Error('PexelsResponseDto::setTotalResults: total value can not be negative');
        this.total_results = total;
    }
    getTotalResults() {
        return this.total_results;
    }
    setPrevPage(prev) {
        if (prev == null)
            throw new Error('PexelsResponseDto::setPrevPage: "prev" can not be null');
        if (prev < 0)
            throw new Error('PexelsResponseDto::setPrevPage: prev value can not be negative');
        this.prev_page = prev;
    }
    getPrevPage() {
        if (this.prev_page == undefined)
            throw new Error("PexelsResponseDto::getPrevPage: prev page doesn't exists");
        return this.prev_page;
    }
    setNextPage(next) {
        if (next == null)
            throw new Error('PexelsResponseDto::setNextPage: "next" can not be null');
        if (next < 0)
            throw new Error('PexelsResponseDto::setNextPage: next value can not be negative');
        this.next_page = next;
    }
    getNextPage() {
        if (this.next_page == undefined)
            throw new Error("PexelsResponseDto::getNextPage: next page doesn't exists");
        return this.next_page;
    }
}
exports.default = PexelsResponseDto;
class PexelsImage {
    constructor(raw) {
        if (raw.id != undefined)
            this.id = raw.id;
        if (raw.width != null)
            this.width = raw.width;
        if (raw.height != null)
            this.height = raw.height;
        if (raw.url != null)
            this.url = raw.url;
        if (raw.alt != null)
            this.alt = raw.alt;
        if (raw.src != null) {
            this.src = new ImageSrc(raw.src);
        }
    }
}
exports.PexelsImage = PexelsImage;
class ImageSrc {
    constructor(raw) {
        if (raw.original != null)
            this.original = raw.original;
        if (raw.large2x != null)
            this.large2x = raw.large2x;
        if (raw.large != null)
            this.large = raw.large;
        if (raw.medium != null)
            this.medium = raw.medium;
        if (raw.small != null)
            this.small = raw.small;
        if (raw.portrait != null)
            this.portrait = raw.portrait;
        if (raw.landscape != null)
            this.landscape = raw.landscape;
        if (raw.tiny != null)
            this.tiny = raw.tiny;
    }
}
exports.ImageSrc = ImageSrc;
//# sourceMappingURL=pexels.response.dto.js.map