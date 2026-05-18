import { Request, Response, NextFunction } from 'express';
import { ITokenService } from '../../../application/ports/services.ports';
import { UserRole } from '../../../domain/value-objects/enums.vo';
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                role: string;
            };
        }
    }
}
export declare function authMiddleware(tokenService: ITokenService): (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export declare function requireRole(...roles: UserRole[]): (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export declare function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): Response<any, Record<string, any>>;
//# sourceMappingURL=auth.middleware.d.ts.map