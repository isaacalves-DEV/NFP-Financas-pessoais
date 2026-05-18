export interface IHashService {
    hash(plain: string): Promise<string>;
    compare(plain: string, hash: string): Promise<boolean>;
}
export interface TokenPayload {
    sub: string;
    email: string;
    role: string;
    type: 'access' | 'refresh';
}
export interface ITokenService {
    generateAccessToken(payload: Omit<TokenPayload, 'type'>): string;
    generateRefreshToken(payload: Omit<TokenPayload, 'type'>): string;
    verifyAccessToken(token: string): TokenPayload;
    verifyRefreshToken(token: string): TokenPayload;
}
export interface IIdGenerator {
    generate(): string;
}
//# sourceMappingURL=services.ports.d.ts.map