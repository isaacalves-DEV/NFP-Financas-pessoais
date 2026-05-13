import { ICryptoRepository, ITransactionRepository } from '../../../domain/ports/repositories.ports';
import { IIdGenerator } from '../../ports/services.ports';
import { CryptoAsset } from '../../../domain/entities/crypto-asset.entity';
import { Money } from '../../../domain/value-objects/money.vo';
import { BusinessRuleViolationError } from '../../../domain/errors/domain.errors';
import { TransactionType } from '../../../domain/value-objects/enums.vo';

export class AddCryptoAssetUseCase {
  constructor(private readonly cryptoRepo: ICryptoRepository, private readonly idGen: IIdGenerator) {}

  async execute(input: { userId: string; symbol: string; name: string; quantity: number; avgBuyPrice: number }): Promise<object> {
    const existing = await this.cryptoRepo.findByUserAndSymbol(input.userId, input.symbol);
    if (existing) {
      existing.addQuantity(input.quantity, input.avgBuyPrice);
      await this.cryptoRepo.update(existing);
      return existing.toJSON();
    }
    const asset = CryptoAsset.create({ id: this.idGen.generate(), ...input });
    await this.cryptoRepo.save(asset);
    return asset.toJSON();
  }
}

export class ListCryptoAssetsUseCase {
  constructor(
    private readonly cryptoRepo: ICryptoRepository,
    private readonly txRepo: ITransactionRepository,
  ) {}

  async execute(userId: string): Promise<{ assets: object[]; totalValue: number; totalInvested: number; totalProfitLoss: number }> {
    const assets = await this.cryptoRepo.findByUserId(userId);
    const totalValue = assets.reduce((s, a) => s + a.totalValue().amount, 0);
    const totalInvested = assets.reduce((s, a) => s + a.avgBuyPrice.amount * a.quantity, 0);
    return {
      assets: assets.map(a => a.toJSON()),
      totalValue: Math.round(totalValue * 100) / 100,
      totalInvested: Math.round(totalInvested * 100) / 100,
      totalProfitLoss: Math.round((totalValue - totalInvested) * 100) / 100,
    };
  }
}

export class UpdateCryptoPriceUseCase {
  constructor(private readonly cryptoRepo: ICryptoRepository) {}

  async execute(assetId: string, userId: string, newPrice: number): Promise<object> {
    const asset = await this.cryptoRepo.findById(assetId);
    if (!asset) throw new BusinessRuleViolationError('NOT_FOUND', 'Crypto asset not found');
    if (!asset.belongsTo(userId)) throw new BusinessRuleViolationError('FORBIDDEN', 'Access denied');
    asset.updateCurrentPrice(Money.create(newPrice));
    await this.cryptoRepo.update(asset);
    return asset.toJSON();
  }
}

export class RemoveCryptoAssetUseCase {
  constructor(private readonly cryptoRepo: ICryptoRepository) {}

  async execute(assetId: string, userId: string): Promise<void> {
    const asset = await this.cryptoRepo.findById(assetId);
    if (!asset) throw new BusinessRuleViolationError('NOT_FOUND', 'Crypto asset not found');
    if (!asset.belongsTo(userId)) throw new BusinessRuleViolationError('FORBIDDEN', 'Access denied');
    await this.cryptoRepo.delete(assetId);
  }
}
