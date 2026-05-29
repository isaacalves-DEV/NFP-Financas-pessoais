import { Router, Request, Response, NextFunction } from 'express';
import { ITokenService } from '../../../application/ports/services.ports';
import {
  AuthController, TransactionController, GoalController,
  AlertController, CryptoController, SimulatorController, UserController,
  CommitmentController
} from '../controllers';



// ── Auth Middleware ───────────────────────────────────────────────────────────

function authMiddleware(tokenService: ITokenService) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Missing token' });
    }
    try {
      const payload = tokenService.verifyAccessToken(header.slice(7));
      (req as any).user = payload;
      next();
    } catch {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
  };
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);
  res.status(500).json({ success: false, error: 'Internal server error' });
}

// ── Router Builder ────────────────────────────────────────────────────────────

interface Controllers {
  auth:        AuthController;
  transaction: TransactionController;
  goal:        GoalController;
  alert:       AlertController;
  crypto:      CryptoController;
  simulator:   SimulatorController;
  user:        UserController;
  commitment:  CommitmentController;
}

export function buildRouter(tokenService: ITokenService, c: Controllers) {
  const router = Router();
  const auth = authMiddleware(tokenService);

  // ── Auth ─────────────────────────────────────────────────────────────────
  router.post('/auth/register', (req, res) => c.auth.handleRegister(req, res));
  router.post('/auth/login',    (req, res) => c.auth.handleLogin(req, res));
  router.post('/auth/refresh',  (req, res) => c.auth.handleRefresh(req, res));
  router.get ('/auth/me', auth, (req, res) => c.auth.handleMe(req, res));

  // ── Transactions ──────────────────────────────────────────────────────────
  router.post  ('/transactions',      auth, (req, res) => c.transaction.handleCreate(req, res));
  router.get   ('/transactions',      auth, (req, res) => c.transaction.handleList(req, res));
  router.get   ('/transactions/balance', auth, (req, res) => c.transaction.handleBalance(req, res));
  router.delete('/transactions/:id',  auth, (req, res) => c.transaction.handleDelete(req, res));
  

  // ── Goals ─────────────────────────────────────────────────────────────────
  router.post  ('/goals',             auth, (req, res) => c.goal.handleCreate(req, res));
  router.get   ('/goals',             auth, (req, res) => c.goal.handleList(req, res));
  router.patch ('/goals/:id/savings', auth, (req, res) => c.goal.handleAddSavings(req, res));
  router.delete('/goals/:id',         auth, (req, res) => c.goal.handleDelete(req, res));

  // ── Alerts ────────────────────────────────────────────────────────────────
  router.get  ('/alerts',              auth, (req, res) => c.alert.handleList(req, res));
  router.patch('/alerts/:id/read',     auth, (req, res) => c.alert.handleMarkRead(req, res));
  router.patch('/alerts/read-all',     auth, (req, res) => c.alert.handleMarkAllRead(req, res));
  router.post ('/alerts/generate',     auth, (req, res) => c.alert.handleGenerate(req, res));

  // ── Crypto ────────────────────────────────────────────────────────────────
  router.post  ('/crypto',        auth, (req, res) => c.crypto.handleAdd(req, res));
  router.get   ('/crypto',        auth, (req, res) => c.crypto.handleList(req, res));
  router.patch ('/crypto/:id',    auth, (req, res) => c.crypto.handleUpdatePrice(req, res));
  router.delete('/crypto/:id',    auth, (req, res) => c.crypto.handleRemove(req, res));

  // ── Simulator ─────────────────────────────────────────────────────────────
  router.post('/simulator', auth, (req, res) => c.simulator.handleSimulate(req, res));

  // ── Users ─────────────────────────────────────────────────────────────────
  router.get  ('/users/profile', auth, (req, res) => c.user.handleProfile(req, res));
  router.patch('/users/profile', auth, (req, res) => c.user.handleUpdate(req, res));
  router.get  ('/users',         auth, (req, res) => c.user.handleList(req, res));

  // ── Commitments (Dívidas e Parcelas) ──────────────────────────────────────
  router.post  ('/commitments',          auth, (req, res) => c.commitment.handleCreate(req, res));
  router.get   ('/commitments',          auth, (req, res) => c.commitment.handleList(req, res));
  router.post  ('/commitments/:id/pay',  auth, (req, res) => c.commitment.handlePay(req, res));
  router.delete('/commitments/:id',      auth, (req, res) => c.commitment.handleDelete(req, res));

  return router;
}