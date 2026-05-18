"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Email = void 0;
const domain_errors_1 = require("../errors/domain.errors");
class Email {
    constructor(value) {
        this._value = value;
    }
    static create(value) {
        if (!value || typeof value !== 'string') {
            throw new domain_errors_1.InvalidValueError('email', 'must be provided');
        }
        const trimmed = value.trim().toLowerCase();
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(trimmed)) {
            throw new domain_errors_1.InvalidValueError('email', 'invalid format');
        }
        if (trimmed.length > 255) {
            throw new domain_errors_1.InvalidValueError('email', 'must be at most 255 characters');
        }
        return new Email(trimmed);
    }
    get value() {
        return this._value;
    }
    equals(other) {
        return this._value === other._value;
    }
    toString() {
        return this._value;
    }
}
exports.Email = Email;
//# sourceMappingURL=email.vo.js.map