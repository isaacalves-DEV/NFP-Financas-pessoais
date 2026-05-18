"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const email_vo_1 = require("../value-objects/email.vo");
const enums_vo_1 = require("../value-objects/enums.vo");
const domain_errors_1 = require("../errors/domain.errors");
class User {
    constructor(props) {
        this.props = props;
    }
    // Factory — applies invariants on creation
    static create(input) {
        User.validateName(input.name);
        if (!input.passwordHash || input.passwordHash.length < 10) {
            throw new domain_errors_1.InvalidValueError('passwordHash', 'must be a valid hash');
        }
        return new User({
            id: input.id,
            name: input.name.trim(),
            email: email_vo_1.Email.create(input.email),
            passwordHash: input.passwordHash,
            role: input.role ?? enums_vo_1.UserRole.USER,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
    }
    // Reconstitution from persistence (no invariant re-validation for immutable fields)
    static reconstitute(props) {
        return new User(props);
    }
    // --- Invariants ---
    static validateName(name) {
        if (!name || typeof name !== 'string') {
            throw new domain_errors_1.InvalidValueError('name', 'must be provided');
        }
        if (name.trim().length < 2) {
            throw new domain_errors_1.InvalidValueError('name', 'must be at least 2 characters');
        }
        if (name.trim().length > 100) {
            throw new domain_errors_1.InvalidValueError('name', 'must be at most 100 characters');
        }
    }
    // --- Getters ---
    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get email() { return this.props.email; }
    get passwordHash() { return this.props.passwordHash; }
    get role() { return this.props.role; }
    get isActive() { return this.props.isActive; }
    get createdAt() { return this.props.createdAt; }
    get updatedAt() { return this.props.updatedAt; }
    // --- Behaviours ---
    updateName(newName) {
        User.validateName(newName);
        this.props.name = newName.trim();
        this.props.updatedAt = new Date();
    }
    updatePassword(newHash) {
        if (!newHash || newHash.length < 10) {
            throw new domain_errors_1.InvalidValueError('passwordHash', 'must be a valid hash');
        }
        this.props.passwordHash = newHash;
        this.props.updatedAt = new Date();
    }
    deactivate() {
        if (!this.props.isActive) {
            throw new domain_errors_1.BusinessRuleViolationError('USER_INACTIVE', 'User is already inactive');
        }
        this.props.isActive = false;
        this.props.updatedAt = new Date();
    }
    promoteToAdmin() {
        if (this.props.role === enums_vo_1.UserRole.ADMIN) {
            throw new domain_errors_1.BusinessRuleViolationError('ALREADY_ADMIN', 'User is already an admin');
        }
        this.props.role = enums_vo_1.UserRole.ADMIN;
        this.props.updatedAt = new Date();
    }
    isAdmin() {
        return this.props.role === enums_vo_1.UserRole.ADMIN;
    }
    toJSON() {
        return {
            id: this.props.id,
            name: this.props.name,
            email: this.props.email.value,
            role: this.props.role,
            isActive: this.props.isActive,
            createdAt: this.props.createdAt,
            updatedAt: this.props.updatedAt,
        };
    }
}
exports.User = User;
//# sourceMappingURL=user.entity.js.map