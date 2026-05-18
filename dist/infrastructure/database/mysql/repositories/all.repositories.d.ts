import { IUserRepository, ITransactionRepository, IGoalRepository, IAlertRepository, ICryptoRepository, TransactionFilters, PaginatedResult } from '../../../../domain/ports/repositories.ports';
import { User } from '../../../../domain/entities/user.entity';
import { Transaction } from '../../../../domain/entities/transaction.entity';
import { Goal } from '../../../../domain/entities/goal.entity';
import { Alert } from '../../../../domain/entities/alert.entity';
import { CryptoAsset } from '../../../../domain/entities/crypto-asset.entity';
import { TransactionType } from '../../../../domain/value-objects/enums.vo';
export declare class MySQLUserRepository implements IUserRepository {
    private map;
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findAll(filters?: {
        role?: string;
        isActive?: boolean;
    }): Promise<User[]>;
    save(user: User): Promise<void>;
    update(user: User): Promise<void>;
    delete(id: string): Promise<void>;
    existsByEmail(email: string): Promise<boolean>;
}
export declare class MySQLTransactionRepository implements ITransactionRepository {
    private map;
    findById(id: string): Promise<Transaction | null>;
    findByFilters(filters: TransactionFilters): Promise<PaginatedResult<Transaction>>;
    sumByUserAndType(userId: string, type: TransactionType, startDate?: Date, endDate?: Date): Promise<number>;
    sumByCategory(userId: string, startDate?: Date, endDate?: Date): Promise<Record<string, number>>;
    save(tx: Transaction): Promise<void>;
    delete(id: string): Promise<void>;
}
export declare class MySQLGoalRepository implements IGoalRepository {
    private map;
    findById(id: string): Promise<Goal | null>;
    findByUserId(userId: string): Promise<Goal[]>;
    findActiveByUserId(userId: string): Promise<Goal[]>;
    save(goal: Goal): Promise<void>;
    update(goal: Goal): Promise<void>;
    delete(id: string): Promise<void>;
}
export declare class MySQLAlertRepository implements IAlertRepository {
    private map;
    findById(id: string): Promise<Alert | null>;
    findByUserId(userId: string, unreadOnly?: boolean): Promise<Alert[]>;
    save(alert: Alert): Promise<void>;
    update(alert: Alert): Promise<void>;
    deleteByUserId(userId: string): Promise<void>;
}
export declare class MySQLCryptoRepository implements ICryptoRepository {
    private map;
    findById(id: string): Promise<CryptoAsset | null>;
    findByUserId(userId: string): Promise<CryptoAsset[]>;
    findByUserAndSymbol(userId: string, symbol: string): Promise<CryptoAsset | null>;
    save(asset: CryptoAsset): Promise<void>;
    update(asset: CryptoAsset): Promise<void>;
    delete(id: string): Promise<void>;
}
//# sourceMappingURL=all.repositories.d.ts.map