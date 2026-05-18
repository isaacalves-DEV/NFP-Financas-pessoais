import { Money } from '../value-objects/money.vo';
import { GoalStatus } from '../value-objects/enums.vo';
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
export declare class Goal {
    private readonly props;
    private constructor();
    static create(input: CreateGoalProps): Goal;
    static reconstitute(props: GoalProps): Goal;
    private static validateTitle;
    private static validateDeadline;
    get id(): string;
    get userId(): string;
    get title(): string;
    get targetAmount(): Money;
    get currentAmount(): Money;
    get deadline(): Date;
    get status(): GoalStatus;
    get createdAt(): Date;
    get updatedAt(): Date;
    addSavings(amount: Money): void;
    cancel(): void;
    progressPercent(): number;
    isOverdue(): boolean;
    daysUntilDeadline(): number;
    belongsTo(userId: string): boolean;
    toJSON(): {
        id: string;
        userId: string;
        title: string;
        targetAmount: number;
        currentAmount: number;
        progressPercent: number;
        deadline: Date;
        status: GoalStatus;
        daysUntilDeadline: number;
        createdAt: Date;
        updatedAt: Date;
    };
}
//# sourceMappingURL=goal.entity.d.ts.map