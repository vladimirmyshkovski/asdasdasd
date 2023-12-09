"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class PexelsRequestDto {
    constructor({ quary, page, from, amount, }) {
        this.setQuary(quary);
        this.setPage(page);
        this.setFromAndAmount(from, amount);
    }
    setQuary(quary) {
        if (quary == null)
            throw new Error('PexelsRequestDto::setQuary: "quary" can not be null');
        if (quary.length == 0)
            throw new Error('PexelsRequestDto::setQuary: "quary" can not be empty');
        this.quary = quary;
    }
    getQuary() {
        return this.quary;
    }
    setPage(page) {
        if (page == null)
            throw new Error('PexelsRequestDto::setPage: "page" can not be null');
        if (page < PexelsRequestDto.MIN_IMAGES_COUNT ||
            page >= PexelsRequestDto.MAX_IMAGES_COUNT)
            throw new Error(`PexelsRequestDto::setPage: "page" must be in ${PexelsRequestDto.MIN_IMAGES_COUNT}-${PexelsRequestDto.MAX_IMAGES_COUNT}`);
        this.page = page;
    }
    getPage() {
        return this.page;
    }
    setFrom(from) {
        if (from == null)
            throw new Error('PexelsRequestDto::setFrom: "from" can not be null');
        if (from < 0 || from >= PexelsRequestDto.MAX_IMAGES_COUNT)
            throw new Error(`PexelsRequestDto::setFrom: "from" must be in ${PexelsRequestDto.MIN_IMAGES_COUNT}-${PexelsRequestDto.MAX_IMAGES_COUNT - 1}`);
        this.from = from;
    }
    getFrom() {
        return this.from;
    }
    setAmount(amount) {
        if (amount == null)
            throw new Error('PexelsRequestDto::setAmount: amount can not be null');
        if (amount <= 0)
            throw new Error('PexelsRequestDto::setAmount: amount must be positive');
        if (this.from + amount < PexelsRequestDto.MIN_IMAGES_COUNT ||
            this.from + amount > PexelsRequestDto.MAX_IMAGES_COUNT)
            throw new Error(`PexelsRequestDto::setAmount: from + amount can not be greater then ${PexelsRequestDto.MIN_IMAGES_COUNT}-${PexelsRequestDto.MAX_IMAGES_COUNT}`);
        this.amount = amount;
    }
    getAmount() {
        return this.amount;
    }
    setFromAndAmount(from, amount) {
        this.setFrom(from);
        this.setAmount(amount);
    }
}
PexelsRequestDto.MAX_IMAGES_COUNT = 80;
PexelsRequestDto.MIN_IMAGES_COUNT = 1;
exports.default = PexelsRequestDto;
//# sourceMappingURL=pexels.request.dto.js.map