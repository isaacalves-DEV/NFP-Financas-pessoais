"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessRuleViolationError = exports.InvalidValueError = exports.DomainError = void 0;
class DomainError extends Error {
    constructor(message) {
        super(message);
        this.name = 'DomainError';
    }
}
exports.DomainError = DomainError;
class InvalidValueError extends DomainError {
    constructor(field, reason) {
        super(`Invalid value for "${field}": ${reason}`);
        this.name = 'InvalidValueError';
    }
}
exports.InvalidValueError = InvalidValueError;
class BusinessRuleViolationError extends DomainError {
    constructor(rule, message) {
        super(`Business rule violation [${rule}]: ${message}`);
        this.name = 'BusinessRuleViolationError';
    }
}
exports.BusinessRuleViolationError = BusinessRuleViolationError;
//# sourceMappingURL=domain.errors.js.map