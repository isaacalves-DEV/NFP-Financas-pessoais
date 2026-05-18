import mysql from 'mysql2/promise';
export declare function getPool(): mysql.Pool;
export declare function query<T = any>(sql: string, params?: any[]): Promise<T[]>;
export declare function queryOne<T = any>(sql: string, params?: any[]): Promise<T | null>;
//# sourceMappingURL=connection.d.ts.map