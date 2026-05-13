import { Request, Response, NextFunction } from 'express';
import { ITokenService } from '../../../application/ports/services.ports';
import { UserRole } from '../../../domain/value-objects/enums.vo';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: string };
    }
  }
}

export function authMiddleware(tokenService: ITokenService) {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    try {
      const token = authHeader.slice(7);
      const payload = tokenService.verifyAccessToken(token);
      req.user = { id: payload.sub, email: payload.email, role: payload.role };
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as UserRole)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  const name = err.constructor.name;

  if (name === 'InvalidValueError' || name === 'ZodError') {
    return res.status(400).json({ error: err.message });
  }

  if (name === 'BusinessRuleViolationError') {
    const msg = err.message;
    if (msg.includes('NOT_FOUND')) return res.status(404).json({ error: msg });
    if (msg.includes('FORBIDDEN')) return res.status(403).json({ error: msg });
    if (msg.includes('DUPLICATE_EMAIL') || msg.includes('INVALID_CREDENTIALS')) {
      return res.status(400).json({ error: msg });
    }
    if (msg.includes('INVALID_TOKEN')) return res.status(401).json({ error: msg });
    return res.status(422).json({ error: msg });
  }

  console.error('[ERROR]', err);
  return res.status(500).json({ error: 'Internal server error' });
}
