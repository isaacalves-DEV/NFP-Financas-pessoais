"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MySQLCryptoRepository = exports.MySQLAlertRepository = exports.MySQLGoalRepository = exports.MySQLTransactionRepository = exports.MySQLUserRepository = void 0;
const connection_1 = require("../connection");
const user_entity_1 = require("../../../../domain/entities/user.entity");
const transaction_entity_1 = require("../../../../domain/entities/transaction.entity");
const goal_entity_1 = require("../../../../domain/entities/goal.entity");
const alert_entity_1 = require("../../../../domain/entities/alert.entity");
const crypto_asset_entity_1 = require("../../../../domain/entities/crypto-asset.entity");
const email_vo_1 = require("../../../../domain/value-objects/email.vo");
const money_vo_1 = require("../../../../domain/value-objects/money.vo");
// ── User Repository ──────────────────────────────────────────────────────────
class MySQLUserRepository {
    map(row) {
        return user_entity_1.User.reconstitute({
            id: row.id, name: row.name,
            email: email_vo_1.Email.create(row.email),
            passwordHash: row.password_hash,
            role: row.role,
            isActive: Boolean(row.is_active),
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at),
        });
    }
    async findById(id) {
        const row = await (0, connection_1.queryOne)('SELECT * FROM users WHERE id = ?', [id]);
        return row ? this.map(row) : null;
    }
    async findByEmail(email) {
        const row = await (0, connection_1.queryOne)('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
        return row ? this.map(row) : null;
    }
    async findAll(filters) {
        let sql = 'SELECT * FROM users WHERE 1=1';
        const params = [];
        if (filters?.role) {
            sql += ' AND role = ?';
            params.push(filters.role);
        }
        if (filters?.isActive !== undefined) {
            sql += ' AND is_active = ?';
            params.push(filters.isActive ? 1 : 0);
        }
        const rows = await (0, connection_1.query)(sql, params);
        return rows.map(r => this.map(r));
    }
    async save(user) {
        await (0, connection_1.query)('INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)', [user.id, user.name, user.email.value, user.passwordHash, user.role, user.isActive ? 1 : 0, user.createdAt, user.updatedAt]);
    }
    async update(user) {
        await (0, connection_1.query)('UPDATE users SET name=?, password_hash=?, role=?, is_active=?, updated_at=? WHERE id=?', [user.name, user.passwordHash, user.role, user.isActive ? 1 : 0, new Date(), user.id]);
    }
    async delete(id) {
        await (0, connection_1.query)('DELETE FROM users WHERE id=?', [id]);
    }
    async existsByEmail(email) {
        const row = await (0, connection_1.queryOne)('SELECT COUNT(*) as c FROM users WHERE email=?', [email.toLowerCase()]);
        return (row?.c ?? 0) > 0;
    }
}
exports.MySQLUserRepository = MySQLUserRepository;
// ── Transaction Repository ───────────────────────────────────────────────────
class MySQLTransactionRepository {
    map(row) {
        return transaction_entity_1.Transaction.reconstitute({
            id: row.id, userId: row.user_id,
            type: row.type,
            category: row.category,
            amount: money_vo_1.Money.create(Number(row.amount), row.currency),
            description: row.description,
            date: new Date(row.date),
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at),
        });
    }
    async findById(id) {
        const row = await (0, connection_1.queryOne)('SELECT * FROM transactions WHERE id=?', [id]);
        return row ? this.map(row) : null;
    }
    async findByFilters(filters) {
        let sql = 'SELECT * FROM transactions WHERE user_id=?';
        const params = [filters.userId];
        if (filters.type) {
            sql += ' AND type=?';
            params.push(filters.type);
        }
        if (filters.category) {
            sql += ' AND category=?';
            params.push(filters.category);
        }
        if (filters.startDate) {
            sql += ' AND date >= ?';
            params.push(filters.startDate);
        }
        if (filters.endDate) {
            sql += ' AND date <= ?';
            params.push(filters.endDate);
        }
        let countSql = 'SELECT COUNT(*) as c FROM transactions WHERE user_id=?';
        const countParams = [filters.userId];
        if (filters.type) {
            countSql += ' AND type=?';
            countParams.push(filters.type);
        }
        if (filters.category) {
            countSql += ' AND category=?';
            countParams.push(filters.category);
        }
        if (filters.startDate) {
            countSql += ' AND date >= ?';
            countParams.push(filters.startDate);
        }
        if (filters.endDate) {
            countSql += ' AND date <= ?';
            countParams.push(filters.endDate);
        }
        const countRow = await (0, connection_1.queryOne)(countSql, countParams);
        const page = Number(filters.page ?? 1);
        const limit = Number(filters.limit ?? 20);
        const offset = (page - 1) * limit;
        sql += ' ORDER BY date DESC LIMIT ? OFFSET ?';
        params.push(Number(limit), Number(offset));
        console.log('PARAMS:', params);
        const rows = await (0, connection_1.query)(sql, params);
        const total = countRow?.c ?? 0;
        return { data: rows.map(r => this.map(r)), total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async sumByUserAndType(userId, type, startDate, endDate) {
        let sql = 'SELECT COALESCE(SUM(amount), 0) as s FROM transactions WHERE user_id=? AND type=?';
        const params = [userId, type];
        if (startDate) {
            sql += ' AND date >= ?';
            params.push(startDate);
        }
        if (endDate) {
            sql += ' AND date <= ?';
            params.push(endDate);
        }
        const row = await (0, connection_1.queryOne)(sql, params);
        return Number(row?.s ?? 0);
    }
    async sumByCategory(userId, startDate, endDate) {
        let sql = "SELECT category, COALESCE(SUM(amount), 0) as s FROM transactions WHERE user_id=? AND type='expense'";
        const params = [userId];
        if (startDate) {
            sql += ' AND date >= ?';
            params.push(startDate);
        }
        if (endDate) {
            sql += ' AND date <= ?';
            params.push(endDate);
        }
        sql += ' GROUP BY category';
        const rows = await (0, connection_1.query)(sql, params);
        return Object.fromEntries(rows.map(r => [r.category, Number(r.s)]));
    }
    async save(tx) {
        await (0, connection_1.query)('INSERT INTO transactions (id, user_id, type, category, amount, currency, description, date, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)', [tx.id, tx.userId, tx.type, tx.category, tx.amount.amount, tx.amount.currency, tx.description, tx.date, tx.createdAt, tx.updatedAt]);
    }
    async delete(id) {
        await (0, connection_1.query)('DELETE FROM transactions WHERE id=?', [id]);
    }
}
exports.MySQLTransactionRepository = MySQLTransactionRepository;
// ── Goal Repository ──────────────────────────────────────────────────────────
class MySQLGoalRepository {
    map(row) {
        return goal_entity_1.Goal.reconstitute({
            id: row.id, userId: row.user_id, title: row.title,
            targetAmount: money_vo_1.Money.create(Number(row.target_amount)),
            currentAmount: money_vo_1.Money.create(Number(row.current_amount)),
            deadline: new Date(row.deadline),
            status: row.status,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at),
        });
    }
    async findById(id) {
        const row = await (0, connection_1.queryOne)('SELECT * FROM goals WHERE id=?', [id]);
        return row ? this.map(row) : null;
    }
    async findByUserId(userId) {
        const rows = await (0, connection_1.query)('SELECT * FROM goals WHERE user_id=? ORDER BY created_at DESC', [userId]);
        return rows.map(r => this.map(r));
    }
    async findActiveByUserId(userId) {
        const rows = await (0, connection_1.query)("SELECT * FROM goals WHERE user_id=? AND status='active'", [userId]);
        return rows.map(r => this.map(r));
    }
    async save(goal) {
        await (0, connection_1.query)('INSERT INTO goals (id, user_id, title, target_amount, current_amount, deadline, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)', [goal.id, goal.userId, goal.title, goal.targetAmount.amount, goal.currentAmount.amount, goal.deadline, goal.status, goal.createdAt, goal.updatedAt]);
    }
    async update(goal) {
        await (0, connection_1.query)('UPDATE goals SET current_amount=?, status=?, updated_at=? WHERE id=?', [goal.currentAmount.amount, goal.status, new Date(), goal.id]);
    }
    async delete(id) {
        await (0, connection_1.query)('DELETE FROM goals WHERE id=?', [id]);
    }
}
exports.MySQLGoalRepository = MySQLGoalRepository;
// ── Alert Repository ─────────────────────────────────────────────────────────
class MySQLAlertRepository {
    map(row) {
        return alert_entity_1.Alert.reconstitute({
            id: row.id, userId: row.user_id,
            type: row.type,
            title: row.title, message: row.message,
            isRead: Boolean(row.is_read),
            metadata: row.metadata ? JSON.parse(row.metadata) : {},
            createdAt: new Date(row.created_at),
        });
    }
    async findById(id) {
        const row = await (0, connection_1.queryOne)('SELECT * FROM alerts WHERE id=?', [id]);
        return row ? this.map(row) : null;
    }
    async findByUserId(userId, unreadOnly = false) {
        let sql = 'SELECT * FROM alerts WHERE user_id=?';
        const params = [userId];
        if (unreadOnly) {
            sql += ' AND is_read=0';
        }
        sql += ' ORDER BY created_at DESC';
        const rows = await (0, connection_1.query)(sql, params);
        return rows.map(r => this.map(r));
    }
    async save(alert) {
        await (0, connection_1.query)('INSERT INTO alerts (id, user_id, type, title, message, is_read, metadata, created_at) VALUES (?,?,?,?,?,?,?,?)', [alert.id, alert.userId, alert.type, alert.title, alert.message, alert.isRead ? 1 : 0, JSON.stringify(alert.metadata), alert.createdAt]);
    }
    async update(alert) {
        await (0, connection_1.query)('UPDATE alerts SET is_read=? WHERE id=?', [alert.isRead ? 1 : 0, alert.id]);
    }
    async deleteByUserId(userId) {
        await (0, connection_1.query)('DELETE FROM alerts WHERE user_id=?', [userId]);
    }
}
exports.MySQLAlertRepository = MySQLAlertRepository;
// ── Crypto Repository ────────────────────────────────────────────────────────
class MySQLCryptoRepository {
    map(row) {
        return crypto_asset_entity_1.CryptoAsset.reconstitute({
            id: row.id, userId: row.user_id, symbol: row.symbol, name: row.name,
            quantity: Number(row.quantity),
            avgBuyPrice: money_vo_1.Money.create(Number(row.avg_buy_price)),
            currentPrice: money_vo_1.Money.create(Number(row.current_price)),
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at),
        });
    }
    async findById(id) {
        const row = await (0, connection_1.queryOne)('SELECT * FROM crypto_assets WHERE id=?', [id]);
        return row ? this.map(row) : null;
    }
    async findByUserId(userId) {
        const rows = await (0, connection_1.query)('SELECT * FROM crypto_assets WHERE user_id=?', [userId]);
        return rows.map(r => this.map(r));
    }
    async findByUserAndSymbol(userId, symbol) {
        const row = await (0, connection_1.queryOne)('SELECT * FROM crypto_assets WHERE user_id=? AND symbol=?', [userId, symbol.toUpperCase()]);
        return row ? this.map(row) : null;
    }
    async save(asset) {
        await (0, connection_1.query)('INSERT INTO crypto_assets (id, user_id, symbol, name, quantity, avg_buy_price, current_price, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)', [asset.id, asset.userId, asset.symbol, asset.name, asset.quantity, asset.avgBuyPrice.amount, asset.currentPrice.amount, asset.createdAt, asset.updatedAt]);
    }
    async update(asset) {
        await (0, connection_1.query)('UPDATE crypto_assets SET quantity=?, avg_buy_price=?, current_price=?, updated_at=? WHERE id=?', [asset.quantity, asset.avgBuyPrice.amount, asset.currentPrice.amount, new Date(), asset.id]);
    }
    async delete(id) {
        await (0, connection_1.query)('DELETE FROM crypto_assets WHERE id=?', [id]);
    }
}
exports.MySQLCryptoRepository = MySQLCryptoRepository;
//# sourceMappingURL=all.repositories.js.map