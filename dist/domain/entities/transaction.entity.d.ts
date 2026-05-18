import { Money } from '../value-objects/money.vo';
import { TransactionType, TransactionCategory } from '../value-objects/enums.vo';
export interface TransactionProps {
    id: string;
    userId: string;
    type: TransactionType;
    category: TransactionCategory;
    amount: Money;
    description: string;
    date: Date;
    createdAt: Date;
    updatedAt: Date;
}
export interface CreateTransactionProps {
    id: string;
    userId: string;
    type: string;
    category: string;
    amount: number;
    description: string;
    date?: Date;
}
export declare class Transaction {
    private readonly props;
    private constructor();
    static create(input: CreateTransactionProps): Transaction;
    static reconstitute(props: TransactionProps): Transaction;
    private static validateDescription;
    private static validateType;
    private static validateCategory;
    get id(): string;
    get userId(): string;
    get type(): TransactionType;
    get category(): TransactionCategory;
    get amount(): Money;
    get description(): string;
    get date(): Date;
    get createdAt(): Date;
    get updatedAt(): Date;
    isIncome(): boolean;
    isExpense(): boolean;
    belongsTo(userId: string): boolean;
    toJSON(): {
        id: string;
        userId: string;
        type: TransactionType;
        category: TransactionCategory;
        amount: number;
        currency: string;
        description: string;
        date: Date;
        createdAt: Date;
        updatedAt: Date;
    };
}
//# sourceMappingURL=transaction.entity.d.ts.map