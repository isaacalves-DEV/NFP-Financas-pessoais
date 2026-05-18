import { ICryptoRepository, ITransactionRepository } from '../../../domain/ports/repositories.ports';
import { IIdGenerator } from '../../ports/services.ports';
export declare class AddCryptoAssetUseCase {
    private readonly cryptoRepo;
    private readonly idGen;
    constructor(cryptoRepo: ICryptoRepository, idGen: IIdGenerator);
    execute(input: {
        userId: string;
        symbol: string;
        name: string;
        quantity: number;
        avgBuyPrice: number;
    }): Promise<object>;
}
export declare class ListCryptoAssetsUseCase {
    private readonly cryptoRepo;
    private readonly txRepo;
    constructor(cryptoRepo: ICryptoRepository, txRepo: ITransactionRepository);
    execute(userId: string): Promise<{
        assets: object[];
        totalValue: number;
        totalInvested: number;
        totalProfitLoss: number;
    }>;
}
export declare class UpdateCryptoPriceUseCase {
    private readonly cryptoRepo;
    constructor(cryptoRepo: ICryptoRepository);
    execute(assetId: string, userId: string, newPrice: number): Promise<object>;
}
export declare class RemoveCryptoAssetUseCase {
    private readonly cryptoRepo;
    constructor(cryptoRepo: ICryptoRepository);
    execute(assetId: string, userId: string): Promise<void>;
}
//# sourceMappingURL=crypto.use-cases.d.ts.map