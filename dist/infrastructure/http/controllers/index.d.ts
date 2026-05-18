import { Request, Response, NextFunction } from 'express';
import { RegisterUserUseCase, LoginUseCase, RefreshTokenUseCase } from '../../../application/use-cases/auth/auth.use-cases';
import { CreateTransactionUseCase, ListTransactionsUseCase, DeleteTransactionUseCase, GetUserBalanceUseCase } from '../../../application/use-cases/transactions/transaction.use-cases';
import { CreateGoalUseCase, ListGoalsUseCase, AddSavingsToGoalUseCase, DeleteGoalUseCase } from '../../../application/use-cases/goals/goal.use-cases';
import { ListAlertsUseCase, MarkAlertAsReadUseCase, GenerateAlertsUseCase } from '../../../application/use-cases/alerts/alert.use-cases';
import { AddCryptoAssetUseCase, ListCryptoAssetsUseCase, UpdateCryptoPriceUseCase, RemoveCryptoAssetUseCase } from '../../../application/use-cases/crypto/crypto.use-cases';
import { RunSimulationUseCase } from '../../../application/use-cases/simulator/simulator.use-case';
import { UpdateUserUseCase, GetUserProfileUseCase, ListUsersUseCase } from '../../../application/use-cases/users/user.use-cases';
export declare class AuthController {
    private readonly register;
    private readonly login;
    private readonly refresh;
    constructor(register: RegisterUserUseCase, login: LoginUseCase, refresh: RefreshTokenUseCase);
    handleRegister: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleLogin: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleRefresh: (req: Request, res: Response, next: NextFunction) => Promise<any>;
}
export declare class TransactionController {
    private readonly create;
    private readonly list;
    private readonly remove;
    private readonly balance;
    constructor(create: CreateTransactionUseCase, list: ListTransactionsUseCase, remove: DeleteTransactionUseCase, balance: GetUserBalanceUseCase);
    handleCreate: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleList: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleDelete: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleBalance: (req: Request, res: Response, next: NextFunction) => Promise<any>;
}
export declare class GoalController {
    private readonly create;
    private readonly list;
    private readonly addSavings;
    private readonly remove;
    constructor(create: CreateGoalUseCase, list: ListGoalsUseCase, addSavings: AddSavingsToGoalUseCase, remove: DeleteGoalUseCase);
    handleCreate: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleList: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleAddSavings: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleDelete: (req: Request, res: Response, next: NextFunction) => Promise<any>;
}
export declare class AlertController {
    private readonly list;
    private readonly markRead;
    private readonly generate;
    constructor(list: ListAlertsUseCase, markRead: MarkAlertAsReadUseCase, generate: GenerateAlertsUseCase);
    handleList: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleMarkRead: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleGenerate: (req: Request, res: Response, next: NextFunction) => Promise<any>;
}
export declare class CryptoController {
    private readonly add;
    private readonly list;
    private readonly updatePrice;
    private readonly remove;
    constructor(add: AddCryptoAssetUseCase, list: ListCryptoAssetsUseCase, updatePrice: UpdateCryptoPriceUseCase, remove: RemoveCryptoAssetUseCase);
    handleAdd: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleList: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleUpdatePrice: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleRemove: (req: Request, res: Response, next: NextFunction) => Promise<any>;
}
export declare class SimulatorController {
    private readonly simulate;
    constructor(simulate: RunSimulationUseCase);
    handleSimulate: (req: Request, res: Response, next: NextFunction) => Promise<any>;
}
export declare class UserController {
    private readonly update;
    private readonly profile;
    private readonly listAll;
    constructor(update: UpdateUserUseCase, profile: GetUserProfileUseCase, listAll: ListUsersUseCase);
    handleProfile: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleUpdate: (req: Request, res: Response, next: NextFunction) => Promise<any>;
    handleListAll: (req: Request, res: Response, next: NextFunction) => Promise<any>;
}
//# sourceMappingURL=index.d.ts.map