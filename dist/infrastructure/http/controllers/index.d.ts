import { Request, Response } from 'express';
import { RegisterUserUseCase, LoginUseCase, RefreshTokenUseCase } from '../../../application/use-cases/auth/auth.use-cases';
import { CreateTransactionUseCase, ListTransactionsUseCase, DeleteTransactionUseCase, GetUserBalanceUseCase } from '../../../application/use-cases/transactions/transaction.use-cases';
import { CreateGoalUseCase, ListGoalsUseCase, AddSavingsToGoalUseCase, DeleteGoalUseCase } from '../../../application/use-cases/goals/goal.use-cases';
import { ListAlertsUseCase, MarkAlertAsReadUseCase, GenerateAlertsUseCase } from '../../../application/use-cases/alerts/alert.use-cases';
import { AddCryptoAssetUseCase, ListCryptoAssetsUseCase, UpdateCryptoPriceUseCase, RemoveCryptoAssetUseCase } from '../../../application/use-cases/crypto/crypto.use-cases';
import { RunSimulationUseCase } from '../../../application/use-cases/simulator/simulator.use-case';
import { UpdateUserUseCase, GetUserProfileUseCase, ListUsersUseCase } from '../../../application/use-cases/users/user.use-cases';
export declare class AuthController {
    private register;
    private login;
    private refresh;
    constructor(register: RegisterUserUseCase, login: LoginUseCase, refresh: RefreshTokenUseCase);
    handleRegister(req: Request, res: Response): Promise<void>;
    handleLogin(req: Request, res: Response): Promise<void>;
    handleRefresh(req: Request, res: Response): Promise<void>;
    handleMe(req: Request, res: Response): Promise<void>;
}
export declare class TransactionController {
    private create;
    private list;
    private remove;
    private balance;
    constructor(create: CreateTransactionUseCase, list: ListTransactionsUseCase, remove: DeleteTransactionUseCase, balance: GetUserBalanceUseCase);
    handleCreate(req: Request, res: Response): Promise<void>;
    handleList(req: Request, res: Response): Promise<void>;
    handleDelete(req: Request, res: Response): Promise<void>;
    handleBalance(req: Request, res: Response): Promise<void>;
}
export declare class GoalController {
    private create;
    private list;
    private addSavings;
    private remove;
    constructor(create: CreateGoalUseCase, list: ListGoalsUseCase, addSavings: AddSavingsToGoalUseCase, remove: DeleteGoalUseCase);
    handleCreate(req: Request, res: Response): Promise<void>;
    handleList(req: Request, res: Response): Promise<void>;
    handleAddSavings(req: Request, res: Response): Promise<void>;
    handleDelete(req: Request, res: Response): Promise<void>;
}
export declare class AlertController {
    private list;
    private markRead;
    private generate;
    constructor(list: ListAlertsUseCase, markRead: MarkAlertAsReadUseCase, generate: GenerateAlertsUseCase);
    handleList(req: Request, res: Response): Promise<void>;
    handleMarkRead(req: Request, res: Response): Promise<void>;
    handleMarkAllRead(req: Request, res: Response): Promise<void>;
    handleGenerate(req: Request, res: Response): Promise<void>;
}
export declare class CryptoController {
    private add;
    private list;
    private update;
    private remove;
    constructor(add: AddCryptoAssetUseCase, list: ListCryptoAssetsUseCase, update: UpdateCryptoPriceUseCase, remove: RemoveCryptoAssetUseCase);
    handleAdd(req: Request, res: Response): Promise<void>;
    handleList(req: Request, res: Response): Promise<void>;
    handleUpdatePrice(req: Request, res: Response): Promise<void>;
    handleRemove(req: Request, res: Response): Promise<void>;
}
export declare class SimulatorController {
    private simulate;
    constructor(simulate: RunSimulationUseCase);
    handleSimulate(req: Request, res: Response): Promise<void>;
}
export declare class UserController {
    private update;
    private profile;
    private listAll;
    constructor(update: UpdateUserUseCase, profile: GetUserProfileUseCase, listAll: ListUsersUseCase);
    handleProfile(req: Request, res: Response): Promise<void>;
    handleUpdate(req: Request, res: Response): Promise<void>;
    handleList(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=index.d.ts.map