import { InvalidValueError } from '../errors/domain.errors';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export enum TransactionCategory {
  FOOD = 'food',
  TRANSPORT = 'transport',
  HEALTH = 'health',
  EDUCATION = 'education',
  ENTERTAINMENT = 'entertainment',
  HOUSING = 'housing',
  CLOTHING = 'clothing',
  SALARY = 'salary',
  INVESTMENT = 'investment',
  OTHER = 'other',
}

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

export enum AlertType {
  HIGH_SPENDING = 'high_spending',
  GOAL_REACHED = 'goal_reached',
  GOAL_DEADLINE = 'goal_deadline',
  BUDGET_EXCEEDED = 'budget_exceeded',
}

export enum GoalStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export class TransactionTypeVO {
  private readonly _value: TransactionType;

  private constructor(value: TransactionType) {
    this._value = value;
  }

  static create(value: string): TransactionTypeVO {
    const valid = Object.values(TransactionType) as string[];
    if (!valid.includes(value)) {
      throw new InvalidValueError(
        'transactionType',
        `must be one of: ${valid.join(', ')}`
      );
    }
    return new TransactionTypeVO(value as TransactionType);
  }

  get value(): TransactionType {
    return this._value;
  }

  isIncome(): boolean {
    return this._value === TransactionType.INCOME;
  }

  isExpense(): boolean {
    return this._value === TransactionType.EXPENSE;
  }
}
