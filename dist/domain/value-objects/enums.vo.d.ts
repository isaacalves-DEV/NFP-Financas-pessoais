export declare enum TransactionType {
    INCOME = "income",
    EXPENSE = "expense"
}
export declare enum TransactionCategory {
    FOOD = "food",
    TRANSPORT = "transport",
    HEALTH = "health",
    EDUCATION = "education",
    ENTERTAINMENT = "entertainment",
    HOUSING = "housing",
    CLOTHING = "clothing",
    SALARY = "salary",
    INVESTMENT = "investment",
    OTHER = "other"
}
export declare enum UserRole {
    ADMIN = "admin",
    USER = "user"
}
export declare enum AlertType {
    HIGH_SPENDING = "high_spending",
    GOAL_REACHED = "goal_reached",
    GOAL_DEADLINE = "goal_deadline",
    BUDGET_EXCEEDED = "budget_exceeded"
}
export declare enum GoalStatus {
    ACTIVE = "active",
    COMPLETED = "completed",
    CANCELLED = "cancelled"
}
export declare class TransactionTypeVO {
    private readonly _value;
    private constructor();
    static create(value: string): TransactionTypeVO;
    get value(): TransactionType;
    isIncome(): boolean;
    isExpense(): boolean;
}
//# sourceMappingURL=enums.vo.d.ts.map