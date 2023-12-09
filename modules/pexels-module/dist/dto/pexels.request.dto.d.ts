export default class PexelsRequestDto {
    constructor({ quary, page, from, amount, }: {
        quary: string;
        page: number;
        from: number;
        amount: number;
    });
    private quary;
    private page;
    private from;
    private amount;
    static readonly MAX_IMAGES_COUNT: number;
    static readonly MIN_IMAGES_COUNT: number;
    setQuary(quary: string): void;
    getQuary(): string;
    setPage(page: number): void;
    getPage(): number;
    private setFrom;
    getFrom(): number;
    private setAmount;
    getAmount(): number;
    setFromAndAmount(from: number, amount: number): void;
}
