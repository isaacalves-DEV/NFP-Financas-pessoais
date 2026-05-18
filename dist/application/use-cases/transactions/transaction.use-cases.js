"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetUserBalanceUseCase = exports.DeleteTransactionUseCase = exports.ListTransactionsUseCase = exports.CreateTransactionUseCase = void 0;
const transaction_entity_1 = require("../../../domain/entities/transaction.entity");
const domain_errors_1 = require("../../../domain/errors/domain.errors");
class CreateTransactionUseCase {
    constructor(txRepo, idGen) {
        this.txRepo = txRepo;
        this.idGen = idGen;
    }
    async execute(input) {
        const tx = transaction_entity_1.Transaction.create({ id: this.idGen.generate(), ...input });
        await this.txRepo.save(tx);
        return tx.toJSON();
    }
}
exports.CreateTransactionUseCase = CreateTransactionUseCase;
// ── List ──────────────────────────────────────────────────────────────────────
class ListTransactionsUseCase {
    constructor(txRepo) {
        this.txRepo = txRepo;
    }
    async execute(filters) {
        const result = await this.txRepo.findByFilters(filters);
        return { ...result, data: result.data.map(t => t.toJSON()) };
    }
}
exports.ListTransactionsUseCase = ListTransactionsUseCase;
// ── Delete ────────────────────────────────────────────────────────────────────
class DeleteTransactionUseCase {
    constructor(txRepo) {
        this.txRepo = txRepo;
    }
    async execute(id, userId) {
        const tx = await this.txRepo.findById(id);
        if (!tx)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'Transaction not found');
        if (!tx.belongsTo(userId))
            throw new domain_errors_1.BusinessRuleViolationError('FORBIDDEN', 'Access denied');
        await this.txRepo.delete(id);
    }
}
exports.DeleteTransactionUseCase = DeleteTransactionUseCase;
// ── Get Balance ───────────────────────────────────────────────────────────────
const enums_vo_1 = require("../../../domain/value-objects/enums.vo");
class GetUserBalanceUseCase {
    constructor(txRepo) {
        this.txRepo = txRepo;
    }
    async execute(userId, startDate, endDate) {
        const [income, expense, byCategory] = await Promise.all([
            this.txRepo.sumByUserAndType(userId, enums_vo_1.TransactionType.INCOME, startDate, endDate),
            this.txRepo.sumByUserAndType(userId, enums_vo_1.TransactionType.EXPENSE, startDate, endDate),
            this.txRepo.sumByCategory(userId, startDate, endDate),
        ]);
        return {
            totalIncome: income,
            totalExpense: expense,
            balance: Math.round((income - expense) * 100) / 100,
            byCategory,
        };
    }
}
exports.GetUserBalanceUseCase = GetUserBalanceUseCase;
//# sourceMappingURL=transaction.use-cases.js.map