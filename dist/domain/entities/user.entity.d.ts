import { Email } from '../value-objects/email.vo';
import { UserRole } from '../value-objects/enums.vo';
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
export declare class User {
    private readonly props;
    private constructor();
    static create(input: CreateUserProps): User;
    static reconstitute(props: UserProps): User;
    private static validateName;
    get id(): string;
    get name(): string;
    get email(): Email;
    get passwordHash(): string;
    get role(): UserRole;
    get isActive(): boolean;
    get createdAt(): Date;
    get updatedAt(): Date;
    updateName(newName: string): void;
    updatePassword(newHash: string): void;
    deactivate(): void;
    promoteToAdmin(): void;
    isAdmin(): boolean;
    toJSON(): {
        id: string;
        name: string;
        email: string;
        role: UserRole;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
}
//# sourceMappingURL=user.entity.d.ts.map