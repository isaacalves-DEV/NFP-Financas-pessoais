import { InvalidValueError, BusinessRuleViolationError } from '../errors/domain.errors';

export class Money {
  private readonly _amount: number;
  private readonly _currency: string;

  private constructor(amount: number, currency: string) {
    this._amount = amount;
    this._currency = currency;
  }

  static create(amount: number, currency: string = 'BRL'): Money {
    // RN02: Não pode haver valores inválidos (negativos ou incorretos)
    if (typeof amount !== 'number' || isNaN(amount)) {
      throw new InvalidValueError('amount', 'must be a valid number');
    }
    if (!isFinite(amount)) {
      throw new InvalidValueError('amount', 'must be finite');
    }
    if (amount < 0) {
      throw new BusinessRuleViolationError('RN02', 'Amount cannot be negative');
    }
    const rounded = Math.round(amount * 100) / 100;
    return new Money(rounded, currency);
  }

  static zero(currency: string = 'BRL'): Money {
    return new Money(0, currency);
  }

  get amount(): number {
    return this._amount;
  }

  get currency(): string {
    return this._currency;
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(
      Math.round((this._amount + other._amount) * 100) / 100,
      this._currency
    );
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    const result = Math.round((this._amount - other._amount) * 100) / 100;
    if (result < 0) {
      throw new BusinessRuleViolationError('RN02', 'Subtraction results in negative balance');
    }
    return new Money(result, this._currency);
  }

  subtractAllowNegative(other: Money): Money {
    this.assertSameCurrency(other);
    const result = Math.round((this._amount - other._amount) * 100) / 100;
    return new Money(Math.abs(result), this._currency);
  }

  isGreaterThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this._amount > other._amount;
  }

  isLessThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this._amount < other._amount;
  }

  equals(other: Money): boolean {
    return this._amount === other._amount && this._currency === other._currency;
  }

  isZero(): boolean {
    return this._amount === 0;
  }

  percentage(percent: number): Money {
    if (percent < 0 || percent > 100) {
      throw new InvalidValueError('percent', 'must be between 0 and 100');
    }
    return new Money(Math.round(this._amount * (percent / 100) * 100) / 100, this._currency);
  }

  private assertSameCurrency(other: Money): void {
    if (this._currency !== other._currency) {
      throw new BusinessRuleViolationError(
        'CURRENCY_MISMATCH',
        `Cannot operate on different currencies: ${this._currency} vs ${other._currency}`
      );
    }
  }

  toString(): string {
    return `${this._currency} ${this._amount.toFixed(2)}`;
  }
}
