import { InvalidValueError } from '../errors/domain.errors';

export type CommitmentType = 'fixed' | 'installment';
export type CommitmentStatus = 'pending' | 'paid';

export interface CommitmentProps {
  id: string;
  userId: string;
  title: string;
  amount: number;
  dueDay: number;
  type: CommitmentType;
  currentInstallment: number | null;
  totalInstallments: number | null;
  category: string;
  status: CommitmentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCommitmentProps {
  id: string;
  userId: string;
  title: string;
  amount: number;
  dueDay: number;
  type: CommitmentType;
  currentInstallment?: number | null;
  totalInstallments?: number | null;
  category: string;
}

export class Commitment {
  private readonly props: CommitmentProps;

  private constructor(props: CommitmentProps) {
    this.props = props;
  }

  static create(input: CreateCommitmentProps): Commitment {
    if (!input.title || input.title.trim().length < 3) {
      throw new InvalidValueError('title', 'must be at least 3 characters');
    }
    if (input.amount <= 0) {
      throw new InvalidValueError('amount', 'must be greater than zero');
    }
    if (input.dueDay < 1 || input.dueDay > 31) {
      throw new InvalidValueError('dueDay', 'must be between 1 and 31');
    }

    return new Commitment({
      id: input.id,
      userId: input.userId,
      title: input.title.trim(),
      amount: input.amount,
      dueDay: input.dueDay,
      type: input.type,
      currentInstallment: input.currentInstallment ?? null,
      totalInstallments: input.totalInstallments ?? null,
      category: input.category,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  static reconstitute(props: CommitmentProps): Commitment {
    return new Commitment(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get title(): string { return this.props.title; }
  get amount(): number { return this.props.amount; }
  get dueDay(): number { return this.props.dueDay; }
  get type(): CommitmentType { return this.props.type; }
  get currentInstallment(): number | null { return this.props.currentInstallment; }
  get totalInstallments(): number | null { return this.props.totalInstallments; }
  get category(): string { return this.props.category; }
  get status(): CommitmentStatus { return this.props.status; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  // ── Comportamentos do Domínio ───────────────────────────────────────────────

  markAsPaid(): void {
    this.props.status = 'paid';
    this.props.updatedAt = new Date();
  }

  advanceInstallment(): void {
    if (this.props.type === 'installment' && this.props.currentInstallment && this.props.totalInstallments) {
      if (this.props.currentInstallment < this.props.totalInstallments) {
        this.props.currentInstallment += 1;
        this.props.updatedAt = new Date();
      }
    }
  }

  resetForNextMonth(): void {
    this.props.status = 'pending';
    this.props.updatedAt = new Date();
  }

  // ── Getters de Formatação ──────────────────────────────────────────────────

  get installmentLabel(): string {
    if (this.props.type === 'fixed') return 'Mensal';
    if (this.props.currentInstallment && this.props.totalInstallments) {
      return `${this.props.currentInstallment}/${this.props.totalInstallments}`;
    }
    return '';
  }

  get isInstallment(): boolean {
    return this.props.type === 'installment';
  }

  toJSON() {
    return {
      id: this.props.id,
      userId: this.props.userId,
      title: this.props.title,
      amount: this.props.amount,
      dueDay: this.props.dueDay,
      type: this.props.type,
      currentInstallment: this.props.currentInstallment,
      totalInstallments: this.props.totalInstallments,
      category: this.props.category,
      status: this.props.status,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}