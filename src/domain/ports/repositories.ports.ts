import { User } from '../entities/user.entity';
import { Transaction } from '../entities/transaction.entity';
import { Goal } from '../entities/goal.entity';
import { Alert } from '../entities/alert.entity';
import { CryptoAsset } from '../entities/crypto-asset.entity';
import { TransactionType, TransactionCategory } from '../value-objects/enums.vo';
import { Commitment } from '../entities/commitment.entity';

export interface ICommitmentRepository {
  findById(id: string): Promise<Commitment | null>;
  findByUserId(userId: string): Promise<Commitment[]>;
  save(commitment: Commitment): Promise<void>;
  update(commitment: Commitment): Promise<void>;
  delete(id: string): Promise<void>;
}

// ── User Repository ─────────────────────────────────────────────────────────
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(filters?: { role?: string; isActive?: boolean }): Promise<User[]>;
  save(user: User): Promise<void>;
  update(user: User): Promise<void>;
  delete(id: string): Promise<void>;
  existsByEmail(email: string): Promise<boolean>;
}

// ── Transaction Repository ───────────────────────────────────────────────────
export interface TransactionFilters {
  userId: string;
  type?: TransactionType;
  category?: TransactionCategory;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ITransactionRepository {
  findById(id: string): Promise<Transaction | null>;
  findByFilters(filters: TransactionFilters): Promise<PaginatedResult<Transaction>>;
  sumByUserAndType(userId: string, type: TransactionType, startDate?: Date, endDate?: Date): Promise<number>;
  sumByCategory(userId: string, startDate?: Date, endDate?: Date): Promise<Record<string, number>>;
  save(transaction: Transaction): Promise<void>;
  delete(id: string): Promise<void>;
}

// ── Goal Repository ──────────────────────────────────────────────────────────
export interface IGoalRepository {
  findById(id: string): Promise<Goal | null>;
  findByUserId(userId: string): Promise<Goal[]>;
  findActiveByUserId(userId: string): Promise<Goal[]>;
  save(goal: Goal): Promise<void>;
  update(goal: Goal): Promise<void>;
  delete(id: string): Promise<void>;
}

// ── Alert Repository ─────────────────────────────────────────────────────────
export interface IAlertRepository {
  findById(id: string): Promise<Alert | null>;
  findByUserId(userId: string, unreadOnly?: boolean): Promise<Alert[]>;
  save(alert: Alert): Promise<void>;
  update(alert: Alert): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
}

// ── Crypto Repository ────────────────────────────────────────────────────────
export interface ICryptoRepository {
  findById(id: string): Promise<CryptoAsset | null>;
  findByUserId(userId: string): Promise<CryptoAsset[]>;
  findByUserAndSymbol(userId: string, symbol: string): Promise<CryptoAsset | null>;
  save(asset: CryptoAsset): Promise<void>;
  update(asset: CryptoAsset): Promise<void>;
  delete(id: string): Promise<void>;
}
