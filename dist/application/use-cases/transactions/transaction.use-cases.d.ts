import { ITransactionRepository, TransactionFilters, PaginatedResult } from '../../../domain/ports/repositories.ports';
import { IIdGenerator } from '../../ports/services.ports';
export interface CreateTransactionInput {
    userId: string;
    type: string;
    category: string;
    amount: number;
    description: string;
    date?: Date;
}
export declare class CreateTransactionUseCase {
    private readonly txRepo;
    private readonly idGen;
    constructor(txRepo: ITransactionRepository, idGen: IIdGenerator);
    execute(input: CreateTransactionInput): Promise<object>;
}
export declare class ListTransactionsUseCase {
    private readonly txRepo;
    constructor(txRepo: ITransactionRepository);
    execute(filters: TransactionFilters): Promise<PaginatedResult<object>>;
}
export declare class DeleteTransactionUseCase {
    private readonly txRepo;
    constructor(txRepo: ITransactionRepository);
    execute(id: string, userId: string): Promise<void>;
}
export interface BalanceOutput {
    totalIncome: number;
    totalExpense: number;
    balance: number;
    byCategory: Record<string, number>;
}
export declare class GetUserBalanceUseCase {
    private readonly txRepo;
    constructor(txRepo: ITransactionRepository);
    execute(userId: string, startDate?: Date, endDate?: Date): Promise<BalanceOutput>;
}
//# sourceMappingURL=transaction.use-cases.d.ts.map