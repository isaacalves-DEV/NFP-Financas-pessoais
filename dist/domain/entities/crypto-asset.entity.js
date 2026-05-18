"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CryptoAsset = void 0;
const money_vo_1 = require("../value-objects/money.vo");
const domain_errors_1 = require("../errors/domain.errors");
class CryptoAsset {
    constructor(props) {
        this.props = props;
    }
    static create(input) {
        CryptoAsset.validateSymbol(input.symbol);
        CryptoAsset.validateQuantity(input.quantity);
        return new CryptoAsset({
            id: input.id,
            userId: input.userId,
            symbol: input.symbol.toUpperCase().trim(),
            name: input.name.trim(),
            quantity: input.quantity,
            avgBuyPrice: money_vo_1.Money.create(input.avgBuyPrice),
            currentPrice: money_vo_1.Money.create(input.currentPrice ?? input.avgBuyPrice),
            createdAt: new Date(),
            updatedAt: new Date(),
        });
    }
    static reconstitute(props) {
        return new CryptoAsset(props);
    }
    static validateSymbol(symbol) {
        if (!symbol || typeof symbol !== 'string') {
            throw new domain_errors_1.InvalidValueError('symbol', 'must be provided');
        }
        const clean = symbol.trim().toUpperCase();
        if (clean.length < 2 || clean.length > 10) {
            throw new domain_errors_1.InvalidValueError('symbol', 'must be between 2 and 10 characters');
        }
        if (!/^[A-Z0-9]+$/.test(clean)) {
            throw new domain_errors_1.InvalidValueError('symbol', 'must contain only letters and numbers');
        }
    }
    static validateQuantity(quantity) {
        if (typeof quantity !== 'number' || isNaN(quantity) || !isFinite(quantity)) {
            throw new domain_errors_1.InvalidValueError('quantity', 'must be a valid number');
        }
        if (quantity <= 0) {
            throw new domain_errors_1.BusinessRuleViolationError('RN02', 'Crypto quantity must be greater than zero');
        }
    }
    // --- Getters ---
    get id() { return this.props.id; }
    get userId() { return this.props.userId; }
    get symbol() { return this.props.symbol; }
    get name() { return this.props.name; }
    get quantity() { return this.props.quantity; }
    get avgBuyPrice() { return this.props.avgBuyPrice; }
    get currentPrice() { return this.props.currentPrice; }
    get createdAt() { return this.props.createdAt; }
    get updatedAt() { return this.props.updatedAt; }
    // --- Behaviours ---
    updateCurrentPrice(price) {
        this.props.currentPrice = price;
        this.props.updatedAt = new Date();
    }
    addQuantity(qty, pricePerUnit) {
        if (qty <= 0)
            throw new domain_errors_1.BusinessRuleViolationError('RN02', 'Quantity to add must be positive');
        const totalCost = this.props.avgBuyPrice.amount * this.props.quantity + pricePerUnit * qty;
        const newQty = this.props.quantity + qty;
        this.props.avgBuyPrice = money_vo_1.Money.create(totalCost / newQty);
        this.props.quantity = newQty;
        this.props.updatedAt = new Date();
    }
    removeQuantity(qty) {
        if (qty <= 0)
            throw new domain_errors_1.BusinessRuleViolationError('RN02', 'Quantity to remove must be positive');
        if (qty > this.props.quantity) {
            throw new domain_errors_1.BusinessRuleViolationError('INSUFFICIENT_QUANTITY', 'Cannot remove more than owned quantity');
        }
        this.props.quantity -= qty;
        this.props.updatedAt = new Date();
    }
    totalValue() {
        return money_vo_1.Money.create(this.props.currentPrice.amount * this.props.quantity);
    }
    profitLoss() {
        const currentVal = this.props.currentPrice.amount * this.props.quantity;
        const costBasis = this.props.avgBuyPrice.amount * this.props.quantity;
        return Math.round((currentVal - costBasis) * 100) / 100;
    }
    profitLossPercent() {
        const costBasis = this.props.avgBuyPrice.amount * this.props.quantity;
        if (costBasis === 0)
            return 0;
        return Math.round((this.profitLoss() / costBasis) * 10000) / 100;
    }
    belongsTo(userId) { return this.props.userId === userId; }
    toJSON() {
        return {
            id: this.props.id,
            userId: this.props.userId,
            symbol: this.props.symbol,
            name: this.props.name,
            quantity: this.props.quantity,
            avgBuyPrice: this.props.avgBuyPrice.amount,
            currentPrice: this.props.currentPrice.amount,
            totalValue: this.totalValue().amount,
            profitLoss: this.profitLoss(),
            profitLossPercent: this.profitLossPercent(),
            createdAt: this.props.createdAt,
            updatedAt: this.props.updatedAt,
        };
    }
}
exports.CryptoAsset = CryptoAsset;
//# sourceMappingURL=crypto-asset.entity.js.map