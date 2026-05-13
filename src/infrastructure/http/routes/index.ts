import { Router } from 'express';
import { authMiddleware, requireRole } from '../middlewares/auth.middleware';
import { ITokenService } from '../../../application/ports/services.ports';
import { UserRole } from '../../../domain/value-objects/enums.vo';
import {
  AuthController, TransactionController, GoalController,
  AlertController, CryptoController, SimulatorController, UserController,
} from '../controllers';

export function buildRouter(
  tokenService: ITokenService,
  controllers: {
    auth: AuthController;
    transaction: TransactionController;
    goal: GoalController;
    alert: AlertController;
    crypto: CryptoController;
    simulator: SimulatorController;
    user: UserController;
  },
): Router {
  const router = Router();
  const auth = authMiddleware(tokenService);
  const admin = requireRole(UserRole.ADMIN);

  // Auth
  router.post('/auth/cadastro', controllers.auth.handleRegister);
  router.post('/auth/login', controllers.auth.handleLogin);
  router.post('/auth/refresh', controllers.auth.handleRefresh);

  // Transactions (RF01, RF02, RF03)
  router.get('/transacoes', auth, controllers.transaction.handleList);
  router.post('/transacoes', auth, controllers.transaction.handleCreate);
  router.delete('/transacoes/:id', auth, controllers.transaction.handleDelete);
  router.get('/usuario/saldo', auth, controllers.transaction.handleBalance);

  // Goals (RF06)
  router.get('/metas', auth, controllers.goal.handleList);
  router.post('/metas', auth, controllers.goal.handleCreate);
  router.patch('/metas/:id/poupar', auth, controllers.goal.handleAddSavings);
  router.delete('/metas/:id', auth, controllers.goal.handleDelete);

  // Alerts (RF04)
  router.get('/alertas', auth, controllers.alert.handleList);
  router.patch('/alertas/:id/lido', auth, controllers.alert.handleMarkRead);
  router.post('/alertas/gerar', auth, controllers.alert.handleGenerate);

  // Crypto
  router.get('/cripto', auth, controllers.crypto.handleList);
  router.post('/cripto', auth, controllers.crypto.handleAdd);
  router.patch('/cripto/:id/preco', auth, controllers.crypto.handleUpdatePrice);
  router.delete('/cripto/:id', auth, controllers.crypto.handleRemove);

  // Simulator (RF05)
  router.post('/simulador', auth, controllers.simulator.handleSimulate);

  // User profile
  router.get('/usuario/perfil', auth, controllers.user.handleProfile);
  router.patch('/usuario', auth, controllers.user.handleUpdate);

  // Admin only (RBAC)
  router.get('/admin/usuarios', auth, admin, controllers.user.handleListAll);

  return router;
}
