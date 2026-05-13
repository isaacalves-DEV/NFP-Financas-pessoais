import { Money } from '../value-objects/money.vo';
import { TransactionType, TransactionCategory } from '../value-objects/enums.vo';
import { InvalidValueError, BusinessRuleViolationError } from '../errors/domain.errors';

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

export class Transaction {
  private readonly props: TransactionProps;

  private constructor(props: TransactionProps) {
    this.props = props;
  }

  static create(input: CreateTransactionProps): Transaction {
    Transaction.validateDescription(input.description);
    Transaction.validateType(input.type);
    Transaction.validateCategory(input.category);

    // RN02: Money VO enforces no-negative invariant
    const amount = Money.create(input.amount);

    if (amount.isZero()) {
      throw new BusinessRuleViolationError('RN02', 'Transaction amount cannot be zero');
    }

    return new Transaction({
      id: input.id,
      userId: input.userId,
      type: input.type as TransactionType,
      category: input.category as TransactionCategory,
      amount,
      description: input.description.trim(),
      date: input.date ?? new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static reconstitute(props: TransactionProps): Transaction {
    return new Transaction(props);
  }

  private static validateDescription(description: string): void {
    if (!description || typeof description !== 'string') {
      throw new InvalidValueError('description', 'must be provided');
    }
    if (description.trim().length < 3) {
      throw new InvalidValueError('description', 'must be at least 3 characters');
    }
    if (description.trim().length > 255) {
      throw new InvalidValueError('description', 'must be at most 255 characters');
    }
  }

  private static validateType(type: string): void {
    const valid = Object.values(TransactionType) as string[];
    if (!valid.includes(type)) {
      throw new InvalidValueError('type', `must be one of: ${valid.join(', ')}`);
    }
  }

  private static validateCategory(category: string): void {
    const valid = Object.values(TransactionCategory) as string[];
    if (!valid.includes(category)) {
      throw new InvalidValueError('category', `must be one of: ${valid.join(', ')}`);
    }
  }

  // --- Getters ---
  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get type(): TransactionType { return this.props.type; }
  get category(): TransactionCategory { return this.props.category; }
  get amount(): Money { return this.props.amount; }
  get description(): string { return this.props.description; }
  get date(): Date { return this.props.date; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  isIncome(): boolean { return this.props.type === TransactionType.INCOME; }
  isExpense(): boolean { return this.props.type === TransactionType.EXPENSE; }

  belongsTo(userId: string): boolean { return this.props.userId === userId; }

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
