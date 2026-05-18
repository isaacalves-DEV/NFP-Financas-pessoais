import { ITokenService, TokenPayload } from '../../application/ports/services.ports';
export declare class JwtTokenService implements ITokenService {
    private readonly secret;
    private readonly refreshSecret;
    private readonly expiresIn;
    private readonly refreshExpiresIn;
    constructor(secret: string, refreshSecret: string, expiresIn?: string, refreshExpiresIn?: string);
    generateAccessToken(payload: Omit<TokenPayload, 'type'>): string;
    generateRefreshToken(payload: Omit<TokenPayload, 'type'>): string;
    verifyAccessToken(token: string): TokenPayload;
    verifyRefreshToken(token: string): TokenPayload;
}
//# sourceMappingURL=jwt-token.service.d.ts.map