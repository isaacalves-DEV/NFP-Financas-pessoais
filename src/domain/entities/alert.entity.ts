import { AlertType } from '../value-objects/enums.vo';
import { InvalidValueError } from '../errors/domain.errors';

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

export class Alert {
  private readonly props: AlertProps;

  private constructor(props: AlertProps) {
    this.props = props;
  }

  static create(input: CreateAlertProps): Alert {
    if (!input.title || input.title.trim().length < 3) {
      throw new InvalidValueError('title', 'must be at least 3 characters');
    }
    if (!input.message || input.message.trim().length < 5) {
      throw new InvalidValueError('message', 'must be at least 5 characters');
    }
    return new Alert({
      id: input.id,
      userId: input.userId,
      type: input.type,
      title: input.title.trim(),
      message: input.message.trim(),
      isRead: false,
      metadata: input.metadata ?? {},
      createdAt: new Date(),
    });
  }

  static reconstitute(props: AlertProps): Alert {
    return new Alert(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get type(): AlertType { return this.props.type; }
  get title(): string { return this.props.title; }
  get message(): string { return this.props.message; }
  get isRead(): boolean { return this.props.isRead; }
  get metadata(): Record<string, unknown> { return this.props.metadata; }
  get createdAt(): Date { return this.props.createdAt; }

  markAsRead(): void {
    this.props.isRead = true;
  }

  belongsTo(userId: string): boolean { return this.props.userId === userId; }

  toJSON() {
    return {
      id: this.props.id,
      userId: this.props.userId,
      type: this.props.type,
      title: this.props.title,
      message: this.props.message,
      isRead: this.props.isRead,
      metadata: this.props.metadata,
      createdAt: this.props.createdAt,
    };
  }
}
