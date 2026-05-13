export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class InvalidValueError extends DomainError {
  constructor(field: string, reason: string) {
    super(`Invalid value for "${field}": ${reason}`);
    this.name = 'InvalidValueError';
  }
}

export class BusinessRuleViolationError extends DomainError {
  constructor(rule: string, message: string) {
    super(`Business rule violation [${rule}]: ${message}`);
    this.name = 'BusinessRuleViolationError';
  }
}
