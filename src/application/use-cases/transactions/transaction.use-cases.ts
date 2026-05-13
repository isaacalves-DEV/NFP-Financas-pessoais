import { ITransactionRepository, TransactionFilters, PaginatedResult } from '../../../domain/ports/repositories.ports';
import { IIdGenerator } from '../../ports/services.ports';
import { Transaction } from '../../../domain/entities/transaction.entity';
import { BusinessRuleViolationError } from '../../../domain/errors/domain.errors';

// ── Create ────────────────────────────────────────────────────────────────────

export interface CreateTransactionInput {
  userId: string;
  type: string;
  category: string;
  amount: number;
  description: string;
  date?: Date;
}

export class CreateTransactionUseCase {
  constructor(
    private readonly txRepo: ITransactionRepository,
    private readonly idGen: IIdGenerator,
  ) {}

  async execute(input: CreateTransactionInput): Promise<object> {
    const tx = Transaction.create({ id: this.idGen.generate(), ...input });
    await this.txRepo.save(tx);
    return tx.toJSON();
  }
}

// ── List ──────────────────────────────────────────────────────────────────────

export class ListTransactionsUseCase {
  constructor(private readonly txRepo: ITransactionRepository) {}

  async execute(filters: TransactionFilters): Promise<PaginatedResult<object>> {
    const result = await this.txRepo.findByFilters(filters);
    return { ...result, data: result.data.map(t => t.toJSON()) };
  }
}

// ── Delete ────────────────────────────────────────────────────────────────────

export class DeleteTransactionUseCase {
  constructor(private readonly txRepo: ITransactionRepository) {}

  async execute(id: string, userId: string): Promise<void> {
    const tx = await this.txRepo.findById(id);
    if (!tx) throw new BusinessRuleViolationError('NOT_FOUND', 'Transaction not found');
    if (!tx.belongsTo(userId)) throw new BusinessRuleViolationError('FORBIDDEN', 'Access denied');
    await this.txRepo.delete(id);
  }
}

// ── Get Balance ───────────────────────────────────────────────────────────────

import { TransactionType } from '../../../domain/value-objects/enums.vo';

export interface BalanceOutput {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  byCategory: Record<string, number>;
}

export class GetUserBalanceUseCase {
  constructor(private readonly txRepo: ITransactionRepository) {}

  async execute(userId: string, startDate?: Date, endDate?: Date): Promise<BalanceOutput> {
    const [income, expense, byCategory] = await Promise.all([
      this.txRepo.sumByUserAndType(userId, TransactionType.INCOME, startDate, endDate),
      this.txRepo.sumByUserAndType(userId, TransactionType.EXPENSE, startDate, endDate),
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
