import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import {
  RegisterUserUseCase, LoginUseCase, RefreshTokenUseCase,
} from '../../../application/use-cases/auth/auth.use-cases';
import {
  CreateTransactionUseCase, ListTransactionsUseCase,
  DeleteTransactionUseCase, GetUserBalanceUseCase,
} from '../../../application/use-cases/transactions/transaction.use-cases';
import {
  CreateGoalUseCase, ListGoalsUseCase,
  AddSavingsToGoalUseCase, DeleteGoalUseCase,
} from '../../../application/use-cases/goals/goal.use-cases';
import {
  ListAlertsUseCase, MarkAlertAsReadUseCase, GenerateAlertsUseCase,
} from '../../../application/use-cases/alerts/alert.use-cases';
import {
  AddCryptoAssetUseCase, ListCryptoAssetsUseCase,
  UpdateCryptoPriceUseCase, RemoveCryptoAssetUseCase,
} from '../../../application/use-cases/crypto/crypto.use-cases';
import { RunSimulationUseCase } from '../../../application/use-cases/simulator/simulator.use-case';
import {
  UpdateUserUseCase, GetUserProfileUseCase, ListUsersUseCase,
} from '../../../application/use-cases/users/user.use-cases';
import {
  CreateCommitmentUseCase, ListCommitmentsUseCase,
  PayCommitmentUseCase, DeleteCommitmentUseCase
} from '../../../application/use-cases/commitments/commitment.use-cases';

// ── helpers ──────────────────────────────────────────────────────────────────

function ok(res: Response, data: unknown, status = 200) {
  res.status(status).json({ success: true, data });
}

function fail(res: Response, message: string, status = 400) {
  res.status(status).json({ success: false, error: message });
}

function handleError(err: unknown, res: Response) {
  if (err instanceof ZodError) {
    return fail(res, err.errors.map(e => e.message).join(', '), 422);
  }
  if (err instanceof Error) {
    const status =
      err.constructor.name === 'BusinessRuleViolationError' ? 409 :
      err.constructor.name === 'InvalidValueError'          ? 422 :
      err.constructor.name === 'NotFoundError'              ? 404 : 400;
    return fail(res, err.message, status);
  }
  return fail(res, 'Internal server error', 500);
}

// ── Auth Controller ───────────────────────────────────────────────────────────

export class AuthController {
  constructor(
    private register: RegisterUserUseCase,
    private login: LoginUseCase,
    private refresh: RefreshTokenUseCase,
  ) {}

  async handleRegister(req: Request, res: Response) {
    try {
      const data = await this.register.execute(req.body);
      ok(res, data, 201);
    } catch (e) { handleError(e, res); }
  }

  async handleLogin(req: Request, res: Response) {
    try {
      const data = await this.login.execute(req.body);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleRefresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) return fail(res, 'refreshToken is required');
      const data = await this.refresh.execute(refreshToken);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleMe(req: Request, res: Response) {
    ok(res, (req as any).user);
  }
}

// ── Transaction Controller ────────────────────────────────────────────────────

export class TransactionController {
  constructor(
    private create: CreateTransactionUseCase,
    private list:   ListTransactionsUseCase,
    private remove: DeleteTransactionUseCase,
    private balance: GetUserBalanceUseCase,
  ) {}

  async handleCreate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const body = req.body;
      const data = await this.create.execute({ ...body, userId });
      ok(res, data, 201);
    } catch (e) { handleError(e, res); }
  }

  async handleList(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const { type, category, startDate, endDate, page, limit } = req.query as any;
      const data = await this.list.execute({
        userId,
        type,
        category,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate:   endDate   ? new Date(endDate)   : undefined,
        page:  page  ? Number(page)  : 1,
        limit: limit ? Number(limit) : 20,
      });
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleDelete(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      // Corrigido: Passando id e userId como dois argumentos separados por vírgula
      await this.remove.execute(req.params.id, userId);
      ok(res, { deleted: true });
    } catch (e) { handleError(e, res); }
  }

  async handleBalance(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      console.log('BALANCE userId:', userId);
      const data = await this.balance.execute(userId);
      console.log('BALANCE data:', data);
      ok(res, data);
    } catch (e) { console.error('BALANCE ERROR:', e); handleError(e, res); }
  }
}

// ── Goal Controller ───────────────────────────────────────────────────────────

export class GoalController {
  constructor(
    private create:     CreateGoalUseCase,
    private list:       ListGoalsUseCase,
    private addSavings: AddSavingsToGoalUseCase,
    private remove:     DeleteGoalUseCase,
  ) {}

  async handleCreate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const body = req.body;
if (body.deadline) body.deadline = new Date(body.deadline);
const data = await this.create.execute({ ...body, userId });
      ok(res, data, 201);
    } catch (e) { handleError(e, res); }
  }

 async handleList(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.list.execute(userId);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleAddSavings(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.addSavings.execute(
        req.params.id,   // 
        userId,          // 
        Number(req.body.amount)
      );
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleDelete(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      await this.remove.execute(req.params.id, userId); 
      ok(res, { deleted: true });
    } catch (e) { handleError(e, res); }
  }
}

// ── Alert Controller ──────────────────────────────────────────────────────────

export class AlertController {
  constructor(
    private list:     ListAlertsUseCase,
    private markRead: MarkAlertAsReadUseCase,
    private generate: GenerateAlertsUseCase,
  ) {}

  async handleList(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const unreadOnly = req.query.unreadOnly === 'true';
      const data = await this.list.execute(userId, unreadOnly);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleMarkRead(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      // ✅ CORREÇÃO: Passando req.params.id primeiro, depois userId
      await this.markRead.execute(req.params.id, userId);
      ok(res, { updated: true });
    } catch (e) { handleError(e, res); }
  }

  async handleMarkAllRead(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const alerts = await this.list.execute(userId, true);
      const items = (alerts as any).alerts ?? alerts;
      
      await Promise.all(
        (Array.isArray(items) ? items : []).map((a: any) =>
          // ✅ CORREÇÃO: Passando a.id primeiro, depois userId
          this.markRead.execute(a.id, userId)
        )
      );
      ok(res, { updated: true });
    } catch (e) { handleError(e, res); }
  }

  async handleGenerate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.generate.execute(userId);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }
}

// ── Crypto Controller ─────────────────────────────────────────────────────────

export class CryptoController {
  constructor(
    private add:    AddCryptoAssetUseCase,
    private list:   ListCryptoAssetsUseCase,
    private update: UpdateCryptoPriceUseCase,
    private remove: RemoveCryptoAssetUseCase,
  ) {}

  async handleAdd(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.add.execute({ ...req.body, userId });
      ok(res, data, 201);
    } catch (e) { handleError(e, res); }
  }

  async handleList(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.list.execute(userId);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleUpdatePrice(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.update.execute(
        userId,
        req.params.id,
        Number(req.body.currentPrice)
      );
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleRemove(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      await this.remove.execute(userId, req.params.id);
      ok(res, { deleted: true });
    } catch (e) { handleError(e, res); }
  }
}

// ── Simulator Controller ──────────────────────────────────────────────────────

export class SimulatorController {
  constructor(private simulate: RunSimulationUseCase) {}

  async handleSimulate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const { monthlySavings, months, annualRate, initialAmount } = req.body;

      // 🛠️ Mapeamos as chaves do body para o contrato atualizado do seu Use Case
      const data = await this.simulate.execute({
        userId,
        extraMonthlySaving: Number(monthlySavings),
        monthsAhead: Number(months),
        annualInterestRate: Number(annualRate), // ✅ Agora a taxa vai para o juro anual
        initialAmount: Number(initialAmount)    // ✅ Agora o aporte inicial é enviado
      });

      ok(res, data);
    } catch (e) { 
      console.error('SIMULATOR ERROR:', e); 
      handleError(e, res); 
    }
  }
}

// ── User Controller ───────────────────────────────────────────────────────────

export class UserController {
  constructor(
    private update:  UpdateUserUseCase,
    private profile: GetUserProfileUseCase,
    private listAll: ListUsersUseCase,
  ) {}

  async handleProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.profile.execute(userId);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleUpdate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.update.execute(userId, req.body);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleList(req: Request, res: Response) {
    try {
      const data = await this.listAll.execute({});
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }
}

// ── Commitment Controller ─────────────────────────────────────────────────────

export class CommitmentController {
  constructor(
    private create: CreateCommitmentUseCase,
    private list: ListCommitmentsUseCase,
    private pay: PayCommitmentUseCase,
    private remove: DeleteCommitmentUseCase
  ) {}

  async handleCreate(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.create.execute({ ...req.body, userId });
      ok(res, data, 201);
    } catch (e) { handleError(e, res); }
  }

  async handleList(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.list.execute(userId);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handlePay(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      const data = await this.pay.execute(req.params.id, userId);
      ok(res, data);
    } catch (e) { handleError(e, res); }
  }

  async handleDelete(req: Request, res: Response) {
    try {
      const userId = (req as any).user.sub;
      await this.remove.execute(req.params.id, userId);
      ok(res, { deleted: true });
    } catch (e) { handleError(e, res); }
  }
}
