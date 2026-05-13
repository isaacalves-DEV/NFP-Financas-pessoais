import jwt from 'jsonwebtoken';
import { ITokenService, TokenPayload } from '../../application/ports/services.ports';
import { BusinessRuleViolationError } from '../../domain/errors/domain.errors';

export class JwtTokenService implements ITokenService {
  constructor(
    private readonly secret: string,
    private readonly refreshSecret: string,
    private readonly expiresIn: string = '7d',
    private readonly refreshExpiresIn: string = '30d',
  ) {}

  generateAccessToken(payload: Omit<TokenPayload, 'type'>): string {
    return jwt.sign({ ...payload, type: 'access' }, this.secret, { expiresIn: this.expiresIn } as any);
  }

  generateRefreshToken(payload: Omit<TokenPayload, 'type'>): string {
    return jwt.sign({ ...payload, type: 'refresh' }, this.refreshSecret, { expiresIn: this.refreshExpiresIn } as any);
  }

  verifyAccessToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, this.secret) as TokenPayload;
    } catch {
      throw new BusinessRuleViolationError('INVALID_TOKEN', 'Access token is invalid or expired');
    }
  }

  verifyRefreshToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, this.refreshSecret) as TokenPayload;
    } catch {
      throw new BusinessRuleViolationError('INVALID_TOKEN', 'Refresh token is invalid or expired');
    }
  }
}
