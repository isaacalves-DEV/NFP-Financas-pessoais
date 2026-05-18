import { Router } from 'express';
import { ITokenService } from '../../../application/ports/services.ports';
import { AuthController, TransactionController, GoalController, AlertController, CryptoController, SimulatorController, UserController } from '../controllers';
export declare function buildRouter(tokenService: ITokenService, controllers: {
    auth: AuthController;
    transaction: TransactionController;
    goal: GoalController;
    alert: AlertController;
    crypto: CryptoController;
    simulator: SimulatorController;
    user: UserController;
}): Router;
//# sourceMappingURL=index.d.ts.map