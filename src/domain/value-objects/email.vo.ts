import { InvalidValueError } from '../errors/domain.errors';

export class Email {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): Email {
    if (!value || typeof value !== 'string') {
      throw new InvalidValueError('email', 'must be provided');
    }
    const trimmed = value.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmed)) {
      throw new InvalidValueError('email', 'invalid format');
    }
    if (trimmed.length > 255) {
      throw new InvalidValueError('email', 'must be at most 255 characters');
    }
    return new Email(trimmed);
  }

  get value(): string {
    return this._value;
  }

  equals(other: Email): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
