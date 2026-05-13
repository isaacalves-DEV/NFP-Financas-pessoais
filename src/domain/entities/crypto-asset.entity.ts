import { Money } from '../value-objects/money.vo';
import { InvalidValueError, BusinessRuleViolationError } from '../errors/domain.errors';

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

export class CryptoAsset {
  private readonly props: CryptoAssetProps;

  private constructor(props: CryptoAssetProps) {
    this.props = props;
  }

  static create(input: CreateCryptoAssetProps): CryptoAsset {
    CryptoAsset.validateSymbol(input.symbol);
    CryptoAsset.validateQuantity(input.quantity);

    return new CryptoAsset({
      id: input.id,
      userId: input.userId,
      symbol: input.symbol.toUpperCase().trim(),
      name: input.name.trim(),
      quantity: input.quantity,
      avgBuyPrice: Money.create(input.avgBuyPrice),
      currentPrice: Money.create(input.currentPrice ?? input.avgBuyPrice),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static reconstitute(props: CryptoAssetProps): CryptoAsset {
    return new CryptoAsset(props);
  }

  private static validateSymbol(symbol: string): void {
    if (!symbol || typeof symbol !== 'string') {
      throw new InvalidValueError('symbol', 'must be provided');
    }
    const clean = symbol.trim().toUpperCase();
    if (clean.length < 2 || clean.length > 10) {
      throw new InvalidValueError('symbol', 'must be between 2 and 10 characters');
    }
    if (!/^[A-Z0-9]+$/.test(clean)) {
      throw new InvalidValueError('symbol', 'must contain only letters and numbers');
    }
  }

  private static validateQuantity(quantity: number): void {
    if (typeof quantity !== 'number' || isNaN(quantity) || !isFinite(quantity)) {
      throw new InvalidValueError('quantity', 'must be a valid number');
    }
    if (quantity <= 0) {
      throw new BusinessRuleViolationError('RN02', 'Crypto quantity must be greater than zero');
    }
  }

  // --- Getters ---
  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get symbol(): string { return this.props.symbol; }
  get name(): string { return this.props.name; }
  get quantity(): number { return this.props.quantity; }
  get avgBuyPrice(): Money { return this.props.avgBuyPrice; }
  get currentPrice(): Money { return this.props.currentPrice; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // --- Behaviours ---
  updateCurrentPrice(price: Money): void {
    this.props.currentPrice = price;
    this.props.updatedAt = new Date();
  }

  addQuantity(qty: number, pricePerUnit: number): void {
    if (qty <= 0) throw new BusinessRuleViolationError('RN02', 'Quantity to add must be positive');
    const totalCost =
      this.props.avgBuyPrice.amount * this.props.quantity + pricePerUnit * qty;
    const newQty = this.props.quantity + qty;
    this.props.avgBuyPrice = Money.create(totalCost / newQty);
    this.props.quantity = newQty;
    this.props.updatedAt = new Date();
  }

  removeQuantity(qty: number): void {
    if (qty <= 0) throw new BusinessRuleViolationError('RN02', 'Quantity to remove must be positive');
    if (qty > this.props.quantity) {
      throw new BusinessRuleViolationError('INSUFFICIENT_QUANTITY', 'Cannot remove more than owned quantity');
    }
    this.props.quantity -= qty;
    this.props.updatedAt = new Date();
  }

  totalValue(): Money {
    return Money.create(this.props.currentPrice.amount * this.props.quantity);
  }

  profitLoss(): number {
    const currentVal = this.props.currentPrice.amount * this.props.quantity;
    const costBasis = this.props.avgBuyPrice.amount * this.props.quantity;
    return Math.round((currentVal - costBasis) * 100) / 100;
  }

  profitLossPercent(): number {
    const costBasis = this.props.avgBuyPrice.amount * this.props.quantity;
    if (costBasis === 0) return 0;
    return Math.round((this.profitLoss() / costBasis) * 10000) / 100;
  }

  belongsTo(userId: string): boolean { return this.props.userId === userId; }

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
