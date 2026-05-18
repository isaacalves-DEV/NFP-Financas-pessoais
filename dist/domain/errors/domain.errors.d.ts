export declare class DomainError extends Error {
    constructor(message: string);
}
export declare class InvalidValueError extends DomainError {
    constructor(field: string, reason: string);
}
export declare class BusinessRuleViolationError extends DomainError {
    constructor(rule: string, message: string);
}
//# sourceMappingURL=domain.errors.d.ts.map