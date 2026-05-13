import { Request, Response, NextFunction } from 'express';
import { RegisterUserUseCase, LoginUseCase, RefreshTokenUseCase } from '../../../application/use-cases/auth/auth.use-cases';
import { CreateTransactionUseCase, ListTransactionsUseCase, DeleteTransactionUseCase, GetUserBalanceUseCase } from '../../../application/use-cases/transactions/transaction.use-cases';
import { CreateGoalUseCase, ListGoalsUseCase, AddSavingsToGoalUseCase, DeleteGoalUseCase } from '../../../application/use-cases/goals/goal.use-cases';
import { ListAlertsUseCase, MarkAlertAsReadUseCase, GenerateAlertsUseCase } from '../../../application/use-cases/alerts/alert.use-cases';
import { AddCryptoAssetUseCase, ListCryptoAssetsUseCase, UpdateCryptoPriceUseCase, RemoveCryptoAssetUseCase } from '../../../application/use-cases/crypto/crypto.use-cases';
import { RunSimulationUseCase } from '../../../application/use-cases/simulator/simulator.use-case';
import { UpdateUserUseCase, GetUserProfileUseCase, ListUsersUseCase } from '../../../application/use-cases/users/user.use-cases';

const ok = (res: Response, data: any, status = 200) => res.status(status).json({ success: true, data });
const wrap = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) => fn(req, res, next).catch(next);

// ── Auth Controller ──────────────────────────────────────────────────────────

export class AuthController {
  constructor(
    private readonly register: RegisterUserUseCase,
    private readonly login: LoginUseCase,
    private readonly refresh: RefreshTokenUseCase,
  ) {}

  handleRegister = wrap(async (req, res) => {
    const data = await this.register.execute(req.body);
    return ok(res, data, 201);
  });

  handleLogin = wrap(async (req, res) => {
    const data = await this.login.execute(req.body);
    return ok(res, data);
  });

  handleRefresh = wrap(async (req, res) => {
    const { refreshToken } = req.body;
    const data = await this.refresh.execute(refreshToken);
    return ok(res, data);
  });
}

// ── Transaction Controller ───────────────────────────────────────────────────

export class TransactionController {
  constructor(
    private readonly create: CreateTransactionUseCase,
    private readonly list: ListTransactionsUseCase,
    private readonly remove: DeleteTransactionUseCase,
    private readonly balance: GetUserBalanceUseCase,
  ) {}

  handleCreate = wrap(async (req, res) => {
    const data = await this.create.execute({ ...req.body, userId: req.user!.id });
    return ok(res, data, 201);
  });

  handleList = wrap(async (req, res) => {
    const { type, category, startDate, endDate, page, limit } = req.query as any;
    const data = await this.list.execute({
      userId: req.user!.id, type, category,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
    return ok(res, data);
  });

  handleDelete = wrap(async (req, res) => {
    await this.remove.execute(req.params.id, req.user!.id);
    return res.status(204).send();
  });

  handleBalance = wrap(async (req, res) => {
    const { startDate, endDate } = req.query as any;
    const data = await this.balance.execute(
      req.user!.id,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
    return ok(res, data);
  });
}

// ── Goal Controller ──────────────────────────────────────────────────────────

export class GoalController {
  constructor(
    private readonly create: CreateGoalUseCase,
    private readonly list: ListGoalsUseCase,
    private readonly addSavings: AddSavingsToGoalUseCase,
    private readonly remove: DeleteGoalUseCase,
  ) {}

  handleCreate = wrap(async (req, res) => {
    const data = await this.create.execute({ ...req.body, userId: req.user!.id, deadline: new Date(req.body.deadline) });
    return ok(res, data, 201);
  });

  handleList = wrap(async (req, res) => {
    const data = await this.list.execute(req.user!.id);
    return ok(res, data);
  });

  handleAddSavings = wrap(async (req, res) => {
    const data = await this.addSavings.execute(req.params.id, req.user!.id, Number(req.body.amount));
    return ok(res, data);
  });

  handleDelete = wrap(async (req, res) => {
    await this.remove.execute(req.params.id, req.user!.id);
    return res.status(204).send();
  });
}

// ── Alert Controller ─────────────────────────────────────────────────────────

export class AlertController {
  constructor(
    private readonly list: ListAlertsUseCase,
    private readonly markRead: MarkAlertAsReadUseCase,
    private readonly generate: GenerateAlertsUseCase,
  ) {}

  handleList = wrap(async (req, res) => {
    const unreadOnly = req.query.unread === 'true';
    const data = await this.list.execute(req.user!.id, unreadOnly);
    return ok(res, data);
  });

  handleMarkRead = wrap(async (req, res) => {
    const data = await this.markRead.execute(req.params.id, req.user!.id);
    return ok(res, data);
  });

  handleGenerate = wrap(async (req, res) => {
    const data = await this.generate.execute(req.user!.id);
    return ok(res, data);
  });
}

// ── Crypto Controller ─────────────────────────────────────────────────────────

export class CryptoController {
  constructor(
    private readonly add: AddCryptoAssetUseCase,
    private readonly list: ListCryptoAssetsUseCase,
    private readonly updatePrice: UpdateCryptoPriceUseCase,
    private readonly remove: RemoveCryptoAssetUseCase,
  ) {}

  handleAdd = wrap(async (req, res) => {
    const data = await this.add.execute({ ...req.body, userId: req.user!.id });
    return ok(res, data, 201);
  });

  handleList = wrap(async (req, res) => {
    const data = await this.list.execute(req.user!.id);
    return ok(res, data);
  });

  handleUpdatePrice = wrap(async (req, res) => {
    const data = await this.updatePrice.execute(req.params.id, req.user!.id, Number(req.body.currentPrice));
    return ok(res, data);
  });

  handleRemove = wrap(async (req, res) => {
    await this.remove.execute(req.params.id, req.user!.id);
    return res.status(204).send();
  });
}

// ── Simulator Controller ──────────────────────────────────────────────────────

export class SimulatorController {
  constructor(private readonly simulate: RunSimulationUseCase) {}

  handleSimulate = wrap(async (req, res) => {
    const data = await this.simulate.execute({ ...req.body, userId: req.user!.id });
    return ok(res, data);
  });
}

// ── User Controller ───────────────────────────────────────────────────────────

export class UserController {
  constructor(
    private readonly update: UpdateUserUseCase,
    private readonly profile: GetUserProfileUseCase,
    private readonly listAll: ListUsersUseCase,
  ) {}

  handleProfile = wrap(async (req, res) => {
    const data = await this.profile.execute(req.user!.id);
    return ok(res, data);
  });

  handleUpdate = wrap(async (req, res) => {
    const data = await this.update.execute(req.user!.id, req.body);
    return ok(res, data);
  });

  handleListAll = wrap(async (req, res) => {
    const data = await this.listAll.execute(req.query as any);
    return ok(res, data);
  });
}
