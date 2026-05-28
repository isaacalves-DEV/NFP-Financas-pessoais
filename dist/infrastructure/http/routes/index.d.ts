import { Request, Response, NextFunction } from 'express';
import { ITokenService } from '../../../application/ports/services.ports';
import { AuthController, TransactionController, GoalController, AlertController, CryptoController, SimulatorController, UserController } from '../controllers';
export declare function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void;
interface Controllers {
    auth: AuthController;
    transaction: TransactionController;
    goal: GoalController;
    alert: AlertController;
    crypto: CryptoController;
    simulator: SimulatorController;
    user: UserController;
}
export declare function buildRouter(tokenService: ITokenService, c: Controllers): import("express-serve-static-core").Router;
export {};
//# sourceMappingURL=index.d.ts.map