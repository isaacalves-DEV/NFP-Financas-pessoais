import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { buildRouter } from './http/routes';
import { errorHandler } from './http/middlewares/auth.middleware';
import { ITokenService } from '../application/ports/services.ports';
import {
  AuthController, TransactionController, GoalController,
  AlertController, CryptoController, SimulatorController, UserController,
  CommitmentController // ✅ Adicionado aqui
} from './http/controllers';

// ✅ Adicionado na Interface
interface Controllers {
  auth: AuthController;
  transaction: TransactionController;
  goal: GoalController;
  alert: AlertController;
  crypto: CryptoController;
  simulator: SimulatorController;
  user: UserController;
  commitment: CommitmentController; 
}

export function createApp(tokenService: ITokenService, controllers: Controllers) {
  const app = express();

  app.use(helmet({
  contentSecurityPolicy: false
}));
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900_000),
    max: Number(process.env.RATE_LIMIT_MAX ?? 100),
    standardHeaders: true,
    legacyHeaders: false,
  }));

  app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
  app.use(express.static('frontend'));
  app.use('/api', buildRouter(tokenService, controllers));

  app.use(errorHandler);

  return app;
}