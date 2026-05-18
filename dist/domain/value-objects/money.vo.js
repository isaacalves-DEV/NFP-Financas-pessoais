"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Money = void 0;
const domain_errors_1 = require("../errors/domain.errors");
class Money {
    constructor(amount, currency) {
        this._amount = amount;
        this._currency = currency;
    }
    static create(amount, currency = 'BRL') {
        // RN02: Não pode haver valores inválidos (negativos ou incorretos)
        if (typeof amount !== 'number' || isNaN(amount)) {
            throw new domain_errors_1.InvalidValueError('amount', 'must be a valid number');
        }
        if (!isFinite(amount)) {
            throw new domain_errors_1.InvalidValueError('amount', 'must be finite');
        }
        if (amount < 0) {
            throw new domain_errors_1.BusinessRuleViolationError('RN02', 'Amount cannot be negative');
        }
        const rounded = Math.round(amount * 100) / 100;
        return new Money(rounded, currency);
    }
    static zero(currency = 'BRL') {
        return new Money(0, currency);
    }
    get amount() {
        return this._amount;
    }
    get currency() {
        return this._currency;
    }
    add(other) {
        this.assertSameCurrency(other);
        return new Money(Math.round((this._amount + other._amount) * 100) / 100, this._currency);
    }
    subtract(other) {
        this.assertSameCurrency(other);
        const result = Math.round((this._amount - other._amount) * 100) / 100;
        if (result < 0) {
            throw new domain_errors_1.BusinessRuleViolationError('RN02', 'Subtraction results in negative balance');
        }
        return new Money(result, this._currency);
    }
    subtractAllowNegative(other) {
        this.assertSameCurrency(other);
        const result = Math.round((this._amount - other._amount) * 100) / 100;
        return new Money(Math.abs(result), this._currency);
    }
    isGreaterThan(other) {
        this.assertSameCurrency(other);
        return this._amount > other._amount;
    }
    isLessThan(other) {
        this.assertSameCurrency(other);
        return this._amount < other._amount;
    }
    equals(other) {
        return this._amount === other._amount && this._currency === other._currency;
    }
    isZero() {
        return this._amount === 0;
    }
    percentage(percent) {
        if (percent < 0 || percent > 100) {
            throw new domain_errors_1.InvalidValueError('percent', 'must be between 0 and 100');
        }
        return new Money(Math.round(this._amount * (percent / 100) * 100) / 100, this._currency);
    }
    assertSameCurrency(other) {
        if (this._currency !== other._currency) {
            throw new domain_errors_1.BusinessRuleViolationError('CURRENCY_MISMATCH', `Cannot operate on different currencies: ${this._currency} vs ${other._currency}`);
        }
    }
    toString() {
        return `${this._currency} ${this._amount.toFixed(2)}`;
    }
}
exports.Money = Money;
//# sourceMappingURL=money.vo.js.map