import { Money } from '../value-objects/money.vo';
export interface CryptoAssetProps {
    id: string;
    userId: string;
    symbol: string;
    name: string;
    quantity: number;
    avgBuyPrice: Money;
    currentPrice: Money;
    createdAt: Date;
    updatedAt: Date;
}
export interface CreateCryptoAssetProps {
    id: string;
    userId: string;
    symbol: string;
    name: string;
    quantity: number;
    avgBuyPrice: number;
    currentPrice?: number;
}
export declare class CryptoAsset {
    private readonly props;
    private constructor();
    static create(input: CreateCryptoAssetProps): CryptoAsset;
    static reconstitute(props: CryptoAssetProps): CryptoAsset;
    private static validateSymbol;
    private static validateQuantity;
    get id(): string;
    get userId(): string;
    get symbol(): string;
    get name(): string;
    get quantity(): number;
    get avgBuyPrice(): Money;
    get currentPrice(): Money;
    get createdAt(): Date;
    get updatedAt(): Date;
    updateCurrentPrice(price: Money): void;
    addQuantity(qty: number, pricePerUnit: number): void;
    removeQuantity(qty: number): void;
    totalValue(): Money;
    profitLoss(): number;
    profitLossPercent(): number;
    belongsTo(userId: string): boolean;
    toJSON(): {
        id: string;
        userId: string;
        symbol: string;
        name: string;
        quantity: number;
        avgBuyPrice: number;
        currentPrice: number;
        totalValue: number;
        profitLoss: number;
        profitLossPercent: number;
        createdAt: Date;
        updatedAt: Date;
    };
}
//# sourceMappingURL=crypto-asset.entity.d.ts.map