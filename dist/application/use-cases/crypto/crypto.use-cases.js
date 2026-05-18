"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RemoveCryptoAssetUseCase = exports.UpdateCryptoPriceUseCase = exports.ListCryptoAssetsUseCase = exports.AddCryptoAssetUseCase = void 0;
const crypto_asset_entity_1 = require("../../../domain/entities/crypto-asset.entity");
const money_vo_1 = require("../../../domain/value-objects/money.vo");
const domain_errors_1 = require("../../../domain/errors/domain.errors");
class AddCryptoAssetUseCase {
    constructor(cryptoRepo, idGen) {
        this.cryptoRepo = cryptoRepo;
        this.idGen = idGen;
    }
    async execute(input) {
        const existing = await this.cryptoRepo.findByUserAndSymbol(input.userId, input.symbol);
        if (existing) {
            existing.addQuantity(input.quantity, input.avgBuyPrice);
            await this.cryptoRepo.update(existing);
            return existing.toJSON();
        }
        const asset = crypto_asset_entity_1.CryptoAsset.create({ id: this.idGen.generate(), ...input });
        await this.cryptoRepo.save(asset);
        return asset.toJSON();
    }
}
exports.AddCryptoAssetUseCase = AddCryptoAssetUseCase;
class ListCryptoAssetsUseCase {
    constructor(cryptoRepo, txRepo) {
        this.cryptoRepo = cryptoRepo;
        this.txRepo = txRepo;
    }
    async execute(userId) {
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
exports.ListCryptoAssetsUseCase = ListCryptoAssetsUseCase;
class UpdateCryptoPriceUseCase {
    constructor(cryptoRepo) {
        this.cryptoRepo = cryptoRepo;
    }
    async execute(assetId, userId, newPrice) {
        const asset = await this.cryptoRepo.findById(assetId);
        if (!asset)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'Crypto asset not found');
        if (!asset.belongsTo(userId))
            throw new domain_errors_1.BusinessRuleViolationError('FORBIDDEN', 'Access denied');
        asset.updateCurrentPrice(money_vo_1.Money.create(newPrice));
        await this.cryptoRepo.update(asset);
        return asset.toJSON();
    }
}
exports.UpdateCryptoPriceUseCase = UpdateCryptoPriceUseCase;
class RemoveCryptoAssetUseCase {
    constructor(cryptoRepo) {
        this.cryptoRepo = cryptoRepo;
    }
    async execute(assetId, userId) {
        const asset = await this.cryptoRepo.findById(assetId);
        if (!asset)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'Crypto asset not found');
        if (!asset.belongsTo(userId))
            throw new domain_errors_1.BusinessRuleViolationError('FORBIDDEN', 'Access denied');
        await this.cryptoRepo.delete(assetId);
    }
}
exports.RemoveCryptoAssetUseCase = RemoveCryptoAssetUseCase;
//# sourceMappingURL=crypto.use-cases.js.map