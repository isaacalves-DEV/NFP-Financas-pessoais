"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Transaction = void 0;
const money_vo_1 = require("../value-objects/money.vo");
const enums_vo_1 = require("../value-objects/enums.vo");
const domain_errors_1 = require("../errors/domain.errors");
class Transaction {
    constructor(props) {
        this.props = props;
    }
    static create(input) {
        Transaction.validateDescription(input.description);
        Transaction.validateType(input.type);
        Transaction.validateCategory(input.category);
        // RN02: Money VO enforces no-negative invariant
        const amount = money_vo_1.Money.create(input.amount);
        if (amount.isZero()) {
            throw new domain_errors_1.BusinessRuleViolationError('RN02', 'Transaction amount cannot be zero');
        }
        return new Transaction({
            id: input.id,
            userId: input.userId,
            type: input.type,
            category: input.category,
            amount,
            description: input.description.trim(),
            date: input.date ?? new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
        });
    }
    static reconstitute(props) {
        return new Transaction(props);
    }
    static validateDescription(description) {
        if (!description || typeof description !== 'string') {
            throw new domain_errors_1.InvalidValueError('description', 'must be provided');
        }
        if (description.trim().length < 3) {
            throw new domain_errors_1.InvalidValueError('description', 'must be at least 3 characters');
        }
        if (description.trim().length > 255) {
            throw new domain_errors_1.InvalidValueError('description', 'must be at most 255 characters');
        }
    }
    static validateType(type) {
        const valid = Object.values(enums_vo_1.TransactionType);
        if (!valid.includes(type)) {
            throw new domain_errors_1.InvalidValueError('type', `must be one of: ${valid.join(', ')}`);
        }
    }
    static validateCategory(category) {
        const valid = Object.values(enums_vo_1.TransactionCategory);
        if (!valid.includes(category)) {
            throw new domain_errors_1.InvalidValueError('category', `must be one of: ${valid.join(', ')}`);
        }
    }
    // --- Getters ---
    get id() { return this.props.id; }
    get userId() { return this.props.userId; }
    get type() { return this.props.type; }
    get category() { return this.props.category; }
    get amount() { return this.props.amount; }
    get description() { return this.props.description; }
    get date() { return this.props.date; }
    get createdAt() { return this.props.createdAt; }
    get updatedAt() { return this.props.updatedAt; }
    isIncome() { return this.props.type === enums_vo_1.TransactionType.INCOME; }
    isExpense() { return this.props.type === enums_vo_1.TransactionType.EXPENSE; }
    belongsTo(userId) { return this.props.userId === userId; }
    toJSON() {
        return {
            id: this.props.id,
            userId: this.props.userId,
            type: this.props.type,
            category: this.props.category,
            amount: this.props.amount.amount,
            currency: this.props.amount.currency,
            description: this.props.description,
            date: this.props.date,
            createdAt: this.props.createdAt,
            updatedAt: this.props.updatedAt,
        };
    }
}
exports.Transaction = Transaction;
//# sourceMappingURL=transaction.entity.js.map