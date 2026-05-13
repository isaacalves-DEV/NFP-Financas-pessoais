import { Email } from '../value-objects/email.vo';
import { UserRole } from '../value-objects/enums.vo';
import { InvalidValueError, BusinessRuleViolationError } from '../errors/domain.errors';

export interface UserProps {
  id: string;
  name: string;
  email: Email;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserProps {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}

export class User {
  private readonly props: UserProps;

  private constructor(props: UserProps) {
    this.props = props;
  }

  // Factory — applies invariants on creation
  static create(input: CreateUserProps): User {
    User.validateName(input.name);

    if (!input.passwordHash || input.passwordHash.length < 10) {
      throw new InvalidValueError('passwordHash', 'must be a valid hash');
    }

    return new User({
      id: input.id,
      name: input.name.trim(),
      email: Email.create(input.email),
      passwordHash: input.passwordHash,
      role: input.role ?? UserRole.USER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // Reconstitution from persistence (no invariant re-validation for immutable fields)
  static reconstitute(props: UserProps): User {
    return new User(props);
  }

  // --- Invariants ---
  private static validateName(name: string): void {
    if (!name || typeof name !== 'string') {
      throw new InvalidValueError('name', 'must be provided');
    }
    if (name.trim().length < 2) {
      throw new InvalidValueError('name', 'must be at least 2 characters');
    }
    if (name.trim().length > 100) {
      throw new InvalidValueError('name', 'must be at most 100 characters');
    }
  }

  // --- Getters ---
  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get email(): Email { return this.props.email; }
  get passwordHash(): string { return this.props.passwordHash; }
  get role(): UserRole { return this.props.role; }
  get isActive(): boolean { return this.props.isActive; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // --- Behaviours ---
  updateName(newName: string): void {
    User.validateName(newName);
    this.props.name = newName.trim();
    this.props.updatedAt = new Date();
  }

  updatePassword(newHash: string): void {
    if (!newHash || newHash.length < 10) {
      throw new InvalidValueError('passwordHash', 'must be a valid hash');
    }
    this.props.passwordHash = newHash;
    this.props.updatedAt = new Date();
  }

  deactivate(): void {
    if (!this.props.isActive) {
      throw new BusinessRuleViolationError('USER_INACTIVE', 'User is already inactive');
    }
    this.props.isActive = false;
    this.props.updatedAt = new Date();
  }

  promoteToAdmin(): void {
    if (this.props.role === UserRole.ADMIN) {
      throw new BusinessRuleViolationError('ALREADY_ADMIN', 'User is already an admin');
    }
    this.props.role = UserRole.ADMIN;
    this.props.updatedAt = new Date();
  }

  isAdmin(): boolean {
    return this.props.role === UserRole.ADMIN;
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
