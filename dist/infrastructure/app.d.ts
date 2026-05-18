import { ITokenService } from '../application/ports/services.ports';
import { AuthController, TransactionController, GoalController, AlertController, CryptoController, SimulatorController, UserController } from './http/controllers';
interface Controllers {
    auth: AuthController;
    transaction: TransactionController;
    goal: GoalController;
    alert: AlertController;
    crypto: CryptoController;
    simulator: SimulatorController;
    user: UserController;
}
export declare function createApp(tokenService: ITokenService, controllers: Controllers): import("express-serve-static-core").Express;
export {};
//# sourceMappingURL=app.d.ts.map