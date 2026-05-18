import { JwtTokenService } from './auth/jwt-token.service';
import { AuthController, TransactionController, GoalController, AlertController, CryptoController, SimulatorController, UserController } from './http/controllers';
export declare function buildContainer(): {
    tokenService: JwtTokenService;
    controllers: {
        auth: AuthController;
        transaction: TransactionController;
        goal: GoalController;
        alert: AlertController;
        crypto: CryptoController;
        simulator: SimulatorController;
        user: UserController;
    };
};
//# sourceMappingURL=container.d.ts.map