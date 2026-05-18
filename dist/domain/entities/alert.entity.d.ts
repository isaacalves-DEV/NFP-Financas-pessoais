import { AlertType } from '../value-objects/enums.vo';
export interface AlertProps {
    id: string;
    userId: string;
    type: AlertType;
    title: string;
    message: string;
    isRead: boolean;
    metadata: Record<string, unknown>;
    createdAt: Date;
}
export interface CreateAlertProps {
    id: string;
    userId: string;
    type: AlertType;
    title: string;
    message: string;
    metadata?: Record<string, unknown>;
}
export declare class Alert {
    private readonly props;
    private constructor();
    static create(input: CreateAlertProps): Alert;
    static reconstitute(props: AlertProps): Alert;
    get id(): string;
    get userId(): string;
    get type(): AlertType;
    get title(): string;
    get message(): string;
    get isRead(): boolean;
    get metadata(): Record<string, unknown>;
    get createdAt(): Date;
    markAsRead(): void;
    belongsTo(userId: string): boolean;
    toJSON(): {
        id: string;
        userId: string;
        type: AlertType;
        title: string;
        message: string;
        isRead: boolean;
        metadata: Record<string, unknown>;
        createdAt: Date;
    };
}
//# sourceMappingURL=alert.entity.d.ts.map