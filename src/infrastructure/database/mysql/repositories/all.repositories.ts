import { query, queryOne } from '../connection';
import {
  IUserRepository, ITransactionRepository, IGoalRepository,
  IAlertRepository, ICryptoRepository, TransactionFilters, PaginatedResult,
} from '../../../../domain/ports/repositories.ports';
import { User } from '../../../../domain/entities/user.entity';
import { Transaction } from '../../../../domain/entities/transaction.entity';
import { Goal } from '../../../../domain/entities/goal.entity';
import { Alert } from '../../../../domain/entities/alert.entity';
import { CryptoAsset } from '../../../../domain/entities/crypto-asset.entity';
import { Email } from '../../../../domain/value-objects/email.vo';
import { Money } from '../../../../domain/value-objects/money.vo';
import { UserRole, GoalStatus, AlertType, TransactionType } from '../../../../domain/value-objects/enums.vo';
import { ICommitmentRepository } from '../../../../domain/ports/repositories.ports';
import { Commitment, CommitmentType, CommitmentStatus } from '../../../../domain/entities/commitment.entity';

// ── User Repository ──────────────────────────────────────────────────────────

export class MySQLUserRepository implements IUserRepository {
  private map(row: any): User {
    return User.reconstitute({
      id: row.id, name: row.name,
      email: Email.create(row.email),
      passwordHash: row.password_hash,
      role: row.role as UserRole,
      isActive: Boolean(row.is_active),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  async findById(id: string): Promise<User | null> {
    const row = await queryOne('SELECT * FROM users WHERE id = ?', [id]);
    return row ? this.map(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await queryOne('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    return row ? this.map(row) : null;
  }

  async findAll(filters?: { role?: string; isActive?: boolean }): Promise<User[]> {
    let sql = 'SELECT * FROM users WHERE 1=1';
    const params: any[] = [];
    if (filters?.role) { sql += ' AND role = ?'; params.push(filters.role); }
    if (filters?.isActive !== undefined) { sql += ' AND is_active = ?'; params.push(filters.isActive ? 1 : 0); }
    const rows = await query(sql, params);
    return rows.map(r => this.map(r));
  }

  async save(user: User): Promise<void> {
    await query(
      'INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)',
      [user.id, user.name, user.email.value, user.passwordHash, user.role, user.isActive ? 1 : 0, user.createdAt, user.updatedAt],
    );
  }

  async update(user: User): Promise<void> {
    await query(
      'UPDATE users SET name=?, password_hash=?, role=?, is_active=?, updated_at=? WHERE id=?',
      [user.name, user.passwordHash, user.role, user.isActive ? 1 : 0, new Date(), user.id],
    );
  }

  async delete(id: string): Promise<void> {
    await query('DELETE FROM users WHERE id=?', [id]);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const row = await queryOne<{ c: number }>('SELECT COUNT(*) as c FROM users WHERE email=?', [email.toLowerCase()]);
    return (row?.c ?? 0) > 0;
  }
}

// ── Transaction Repository ───────────────────────────────────────────────────

export class MySQLTransactionRepository implements ITransactionRepository {
  private map(row: any): Transaction {
    return Transaction.reconstitute({
      id: row.id, userId: row.user_id,
      type: row.type as TransactionType,
      category: row.category,
      amount: Money.create(Number(row.amount), row.currency),
      description: row.description,
      date: new Date(row.date),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  async findById(id: string): Promise<Transaction | null> {
    const row = await queryOne('SELECT * FROM transactions WHERE id=?', [id]);
    return row ? this.map(row) : null;
  }

  async findByFilters(filters: TransactionFilters): Promise<PaginatedResult<Transaction>> {
    let sql = 'SELECT * FROM transactions WHERE user_id=?';
    const params: any[] = [filters.userId];
    if (filters.type) { sql += ' AND type=?'; params.push(filters.type); }
    if (filters.category) { sql += ' AND category=?'; params.push(filters.category); }
    if (filters.startDate) { sql += ' AND date >= ?'; params.push(filters.startDate); }
    if (filters.endDate) { sql += ' AND date <= ?'; params.push(filters.endDate); }

   let countSql = 'SELECT COUNT(*) as c FROM transactions WHERE user_id=?';
const countParams: any[] = [filters.userId];
if (filters.type) { countSql += ' AND type=?'; countParams.push(filters.type); }
if (filters.category) { countSql += ' AND category=?'; countParams.push(filters.category); }
if (filters.startDate) { countSql += ' AND date >= ?'; countParams.push(filters.startDate); }
if (filters.endDate) { countSql += ' AND date <= ?'; countParams.push(filters.endDate); }
const countRow = await queryOne<{ c: number }>(countSql, countParams);

    const page = Number(filters.page ?? 1);
const limit = Number(filters.limit ?? 20);
const offset = (page - 1) * limit;
   sql += ' ORDER BY date DESC LIMIT ? OFFSET ?';
params.push(Number(limit), Number(offset));
console.log('PARAMS:', params);

    const rows = await query(sql, params);
    const total = countRow?.c ?? 0;
    return { data: rows.map(r => this.map(r)), total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async sumByUserAndType(userId: string, type: TransactionType, startDate?: Date, endDate?: Date): Promise<number> {
    let sql = 'SELECT COALESCE(SUM(amount), 0) as s FROM transactions WHERE user_id=? AND type=?';
    const params: any[] = [userId, type];
    if (startDate) { sql += ' AND date >= ?'; params.push(startDate); }
    if (endDate) { sql += ' AND date <= ?'; params.push(endDate); }
    const row = await queryOne<{ s: string }>(sql, params);
    return Number(row?.s ?? 0);
  }

  async sumByCategory(userId: string, startDate?: Date, endDate?: Date): Promise<Record<string, number>> {
    let sql = "SELECT category, COALESCE(SUM(amount), 0) as s FROM transactions WHERE user_id=? AND type='expense'";
    const params: any[] = [userId];
    if (startDate) { sql += ' AND date >= ?'; params.push(startDate); }
    if (endDate) { sql += ' AND date <= ?'; params.push(endDate); }
    sql += ' GROUP BY category';
    const rows = await query<{ category: string; s: string }>(sql, params);
    return Object.fromEntries(rows.map(r => [r.category, Number(r.s)]));
  }

  async save(tx: Transaction): Promise<void> {
    await query(
      'INSERT INTO transactions (id, user_id, type, category, amount, currency, description, date, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [tx.id, tx.userId, tx.type, tx.category, tx.amount.amount, tx.amount.currency, tx.description, tx.date, tx.createdAt, tx.updatedAt],
    );
  }

  async delete(id: string): Promise<void> {
    await query('DELETE FROM transactions WHERE id=?', [id]);
  }
}

// ── Goal Repository ──────────────────────────────────────────────────────────

export class MySQLGoalRepository implements IGoalRepository {
  private map(row: any): Goal {
    return Goal.reconstitute({
      id: row.id, userId: row.user_id, title: row.title,
      targetAmount: Money.create(Number(row.target_amount)),
      currentAmount: Money.create(Number(row.current_amount)),
      deadline: new Date(row.deadline),
      status: row.status as GoalStatus,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  async findById(id: string): Promise<Goal | null> {
    const row = await queryOne('SELECT * FROM goals WHERE id=?', [id]);
    return row ? this.map(row) : null;
  }

  async findByUserId(userId: string): Promise<Goal[]> {
    const rows = await query('SELECT * FROM goals WHERE user_id=? ORDER BY created_at DESC', [userId]);
    return rows.map(r => this.map(r));
  }

  async findActiveByUserId(userId: string): Promise<Goal[]> {
    const rows = await query("SELECT * FROM goals WHERE user_id=? AND status='active'", [userId]);
    return rows.map(r => this.map(r));
  }

  async save(goal: Goal): Promise<void> {
    await query(
      'INSERT INTO goals (id, user_id, title, target_amount, current_amount, deadline, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)',
      [goal.id, goal.userId, goal.title, goal.targetAmount.amount, goal.currentAmount.amount, goal.deadline, goal.status, goal.createdAt, goal.updatedAt],
    );
  }

  async update(goal: Goal): Promise<void> {
    await query(
      'UPDATE goals SET current_amount=?, status=?, updated_at=? WHERE id=?',
      [goal.currentAmount.amount, goal.status, new Date(), goal.id],
    );
  }

  async delete(id: string): Promise<void> {
    await query('DELETE FROM goals WHERE id=?', [id]);
  }
}

// ── Alert Repository ─────────────────────────────────────────────────────────

export class MySQLAlertRepository implements IAlertRepository {
  private map(row: any): Alert {
    return Alert.reconstitute({
      id: row.id, 
      userId: row.user_id,
      type: row.type as AlertType,
      title: row.title, 
      message: row.message,
      isRead: Boolean(row.is_read),
      metadata: typeof row.metadata === 'string' ? JSON.parse(row.metadata) : (row.metadata || {}),
      createdAt: new Date(row.created_at),
    });
  }

  async findById(id: string): Promise<Alert | null> {
    const row = await queryOne('SELECT * FROM alerts WHERE id=?', [id]);
    return row ? this.map(row) : null;
  }

  async findByUserId(userId: string, unreadOnly = false): Promise<Alert[]> {
    let sql = 'SELECT * FROM alerts WHERE user_id=?';
    const params: any[] = [userId];
    if (unreadOnly) { sql += ' AND is_read=0'; }
    sql += ' ORDER BY created_at DESC';
    const rows = await query(sql, params);
    return rows.map(r => this.map(r));
  }

  async save(alert: Alert): Promise<void> {
    await query(
      'INSERT INTO alerts (id, user_id, type, title, message, is_read, metadata, created_at) VALUES (?,?,?,?,?,?,?,?)',
      [alert.id, alert.userId, alert.type, alert.title, alert.message, alert.isRead ? 1 : 0, JSON.stringify(alert.metadata), alert.createdAt],
    );
  }

  async update(alert: Alert): Promise<void> {
    await query('UPDATE alerts SET is_read=? WHERE id=?', [alert.isRead ? 1 : 0, alert.id]);
  }

  async deleteByUserId(userId: string): Promise<void> {
    await query('DELETE FROM alerts WHERE user_id=?', [userId]);
  }
}

// ── Crypto Repository ────────────────────────────────────────────────────────

export class MySQLCryptoRepository implements ICryptoRepository {
  private map(row: any): CryptoAsset {
    return CryptoAsset.reconstitute({
      id: row.id, userId: row.user_id, symbol: row.symbol, name: row.name,
      quantity: Number(row.quantity),
      avgBuyPrice: Money.create(Number(row.avg_buy_price)),
      currentPrice: Money.create(Number(row.current_price)),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  async findById(id: string): Promise<CryptoAsset | null> {
    const row = await queryOne('SELECT * FROM crypto_assets WHERE id=?', [id]);
    return row ? this.map(row) : null;
  }

  async findByUserId(userId: string): Promise<CryptoAsset[]> {
    const rows = await query('SELECT * FROM crypto_assets WHERE user_id=?', [userId]);
    return rows.map(r => this.map(r));
  }

  async findByUserAndSymbol(userId: string, symbol: string): Promise<CryptoAsset | null> {
    const row = await queryOne('SELECT * FROM crypto_assets WHERE user_id=? AND symbol=?', [userId, symbol.toUpperCase()]);
    return row ? this.map(row) : null;
  }

  async save(asset: CryptoAsset): Promise<void> {
    await query(
      'INSERT INTO crypto_assets (id, user_id, symbol, name, quantity, avg_buy_price, current_price, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)',
      [asset.id, asset.userId, asset.symbol, asset.name, asset.quantity, asset.avgBuyPrice.amount, asset.currentPrice.amount, asset.createdAt, asset.updatedAt],
    );
  }

  async update(asset: CryptoAsset): Promise<void> {
    await query(
      'UPDATE crypto_assets SET quantity=?, avg_buy_price=?, current_price=?, updated_at=? WHERE id=?',
      [asset.quantity, asset.avgBuyPrice.amount, asset.currentPrice.amount, new Date(), asset.id],
    );
  }

  async delete(id: string): Promise<void> {
    await query('DELETE FROM crypto_assets WHERE id=?', [id]);
  }
}

// ── Commitment Repository ────────────────────────────────────────────────────

export class MySQLCommitmentRepository implements ICommitmentRepository {
  private map(row: any): Commitment {
    return Commitment.reconstitute({
      id: row.id,
      userId: row.user_id,
      title: row.title,
      amount: Number(row.amount),
      dueDay: Number(row.due_day),
      type: row.type as CommitmentType,
      currentInstallment: row.current_installment !== null ? Number(row.current_installment) : null,
      totalInstallments: row.total_installments !== null ? Number(row.total_installments) : null,
      category: row.category,
      status: row.status as CommitmentStatus,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  async findById(id: string): Promise<Commitment | null> {
    const row = await queryOne('SELECT * FROM commitments WHERE id=?', [id]);
    return row ? this.map(row) : null;
  }

  async findByUserId(userId: string): Promise<Commitment[]> {
    // Traz ordenado pelos que vencem primeiro (due_day menor)
    const rows = await query('SELECT * FROM commitments WHERE user_id=? ORDER BY status DESC, due_day ASC', [userId]);
    return rows.map(r => this.map(r));
  }

  async save(commitment: Commitment): Promise<void> {
    await query(
      `INSERT INTO commitments 
      (id, user_id, title, amount, due_day, type, current_installment, total_installments, category, status, created_at, updated_at) 
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        commitment.id, commitment.userId, commitment.title, commitment.amount,
        commitment.dueDay, commitment.type, commitment.currentInstallment,
        commitment.totalInstallments, commitment.category, commitment.status,
        commitment.createdAt, commitment.updatedAt
      ]
    );
  }

  async update(commitment: Commitment): Promise<void> {
    await query(
      `UPDATE commitments 
       SET current_installment=?, status=?, updated_at=? 
       WHERE id=?`,
      [commitment.currentInstallment, commitment.status, new Date(), commitment.id]
    );
  }

  async delete(id: string): Promise<void> {
    await query('DELETE FROM commitments WHERE id=?', [id]);
  }
}
