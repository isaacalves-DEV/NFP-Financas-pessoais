import { Money } from '../value-objects/money.vo';
import { GoalStatus } from '../value-objects/enums.vo';
import { InvalidValueError, BusinessRuleViolationError } from '../errors/domain.errors';

export interface GoalProps {
  id: string;
  userId: string;
  title: string;
  targetAmount: Money;
  currentAmount: Money;
  deadline: Date;
  status: GoalStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateGoalProps {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  deadline: Date;
}

export class Goal {
  private readonly props: GoalProps;

  private constructor(props: GoalProps) {
    this.props = props;
  }

  static create(input: CreateGoalProps): Goal {
    Goal.validateTitle(input.title);
    Goal.validateDeadline(input.deadline);

    // RN04: Metas devem ter valor e prazo definidos
    const targetAmount = Money.create(input.targetAmount);
    if (targetAmount.isZero()) {
      throw new BusinessRuleViolationError('RN04', 'Goal target amount must be greater than zero');
    }

    return new Goal({
      id: input.id,
      userId: input.userId,
      title: input.title.trim(),
      targetAmount,
      currentAmount: Money.zero(),
      deadline: input.deadline,
      status: GoalStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static reconstitute(props: GoalProps): Goal {
    return new Goal(props);
  }

  private static validateTitle(title: string): void {
    if (!title || typeof title !== 'string') {
      throw new InvalidValueError('title', 'must be provided');
    }
    if (title.trim().length < 3) {
      throw new InvalidValueError('title', 'must be at least 3 characters');
    }
    if (title.trim().length > 100) {
      throw new InvalidValueError('title', 'must be at most 100 characters');
    }
  }

  private static validateDeadline(deadline: Date): void {
    if (!(deadline instanceof Date) || isNaN(deadline.getTime())) {
      throw new InvalidValueError('deadline', 'must be a valid date');
    }
    // RN04: prazo deve ser no futuro
    if (deadline <= new Date()) {
      throw new BusinessRuleViolationError('RN04', 'Goal deadline must be in the future');
    }
  }

  // --- Getters ---
  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get title(): string { return this.props.title; }
  get targetAmount(): Money { return this.props.targetAmount; }
  get currentAmount(): Money { return this.props.currentAmount; }
  get deadline(): Date { return this.props.deadline; }
  get status(): GoalStatus { return this.props.status; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // --- Behaviours ---
  addSavings(amount: Money): void {
    if (this.props.status !== GoalStatus.ACTIVE) {
      throw new BusinessRuleViolationError('GOAL_INACTIVE', 'Cannot add savings to an inactive goal');
    }
    this.props.currentAmount = this.props.currentAmount.add(amount);
    this.props.updatedAt = new Date();

    // Auto-complete if target reached
    if (!this.props.currentAmount.isLessThan(this.props.targetAmount)) {
      this.props.status = GoalStatus.COMPLETED;
    }
  }

  cancel(): void {
    if (this.props.status === GoalStatus.COMPLETED) {
      throw new BusinessRuleViolationError('GOAL_COMPLETED', 'Cannot cancel a completed goal');
    }
    if (this.props.status === GoalStatus.CANCELLED) {
      throw new BusinessRuleViolationError('GOAL_CANCELLED', 'Goal is already cancelled');
    }
    this.props.status = GoalStatus.CANCELLED;
    this.props.updatedAt = new Date();
  }

  progressPercent(): number {
    if (this.props.targetAmount.isZero()) return 0;
    return Math.min(
      100,
      Math.round((this.props.currentAmount.amount / this.props.targetAmount.amount) * 100)
    );
  }

  isOverdue(): boolean {
    return this.props.status === GoalStatus.ACTIVE && this.props.deadline < new Date();
  }

  daysUntilDeadline(): number {
    const diff = this.props.deadline.getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  belongsTo(userId: string): boolean { return this.props.userId === userId; }

  toJSON() {
    return {
      id: this.props.id,
      userId: this.props.userId,
      title: this.props.title,
      targetAmount: this.props.targetAmount.amount,
      currentAmount: this.props.currentAmount.amount,
      progressPercent: this.progressPercent(),
      deadline: this.props.deadline,
      status: this.props.status,
      daysUntilDeadline: this.daysUntilDeadline(),
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
