import { v4 as uuid } from 'uuid';
import { IIdGenerator } from '../application/ports/services.ports';
import { BcryptHashService } from './auth/bcrypt-hash.service';
import { JwtTokenService } from './auth/jwt-token.service';
import {
  MySQLUserRepository, MySQLTransactionRepository, MySQLGoalRepository,
  MySQLAlertRepository, MySQLCryptoRepository, MySQLCommitmentRepository, // <-- Repositório Adicionado
} from './database/mysql/repositories/all.repositories';
import { AlertGeneratorService } from '../domain/services/alert-generator.service';
import { FinancialSimulatorService } from '../domain/services/financial-simulator.service';
import { RegisterUserUseCase, LoginUseCase, RefreshTokenUseCase } from '../application/use-cases/auth/auth.use-cases';
import { CreateTransactionUseCase, ListTransactionsUseCase, DeleteTransactionUseCase, GetUserBalanceUseCase } from '../application/use-cases/transactions/transaction.use-cases';
import { CreateGoalUseCase, ListGoalsUseCase, AddSavingsToGoalUseCase, DeleteGoalUseCase } from '../application/use-cases/goals/goal.use-cases';
import { ListAlertsUseCase, MarkAlertAsReadUseCase, GenerateAlertsUseCase } from '../application/use-cases/alerts/alert.use-cases';
import { AddCryptoAssetUseCase, ListCryptoAssetsUseCase, UpdateCryptoPriceUseCase, RemoveCryptoAssetUseCase } from '../application/use-cases/crypto/crypto.use-cases';
import { RunSimulationUseCase } from '../application/use-cases/simulator/simulator.use-case';
import { UpdateUserUseCase, GetUserProfileUseCase, ListUsersUseCase } from '../application/use-cases/users/user.use-cases';

// 🌟 Importações dos Casos de Uso de Compromissos
import {
  CreateCommitmentUseCase, ListCommitmentsUseCase,
  PayCommitmentUseCase, DeleteCommitmentUseCase
} from '../application/use-cases/commitments/commitment.use-cases';

import {
  AuthController, TransactionController, GoalController,
  AlertController, CryptoController, SimulatorController, UserController,
  CommitmentController, // <-- Controller Adicionado
} from './http/controllers';

const idGen: IIdGenerator = { generate: () => uuid() };

export function buildContainer() {
  const hashService = new BcryptHashService(Number(process.env.BCRYPT_ROUNDS ?? 12));
  const tokenService = new JwtTokenService(
    process.env.JWT_SECRET!,
    process.env.JWT_REFRESH_SECRET!,
    process.env.JWT_EXPIRES_IN ?? '7d',
    process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  );

  const userRepo = new MySQLUserRepository();
  const txRepo = new MySQLTransactionRepository();
  const goalRepo = new MySQLGoalRepository();
  const alertRepo = new MySQLAlertRepository();
  const cryptoRepo = new MySQLCryptoRepository();
  const commitmentRepo = new MySQLCommitmentRepository(); // <-- Instância do Repositório Adicionada

  const alertGenerator = new AlertGeneratorService();
  const simulator = new FinancialSimulatorService();

  const controllers = {
    auth: new AuthController(
      new RegisterUserUseCase(userRepo, hashService, idGen),
      new LoginUseCase(userRepo, hashService, tokenService),
      new RefreshTokenUseCase(userRepo, tokenService),
    ),
    transaction: new TransactionController(
      new CreateTransactionUseCase(txRepo, idGen),
      new ListTransactionsUseCase(txRepo),
      new DeleteTransactionUseCase(txRepo),
      new GetUserBalanceUseCase(txRepo),
    ),
    goal: new GoalController(
      new CreateGoalUseCase(goalRepo, idGen),
      new ListGoalsUseCase(goalRepo),
      new AddSavingsToGoalUseCase(goalRepo),
      new DeleteGoalUseCase(goalRepo),
    ),
    alert: new AlertController(
      new ListAlertsUseCase(alertRepo),
      new MarkAlertAsReadUseCase(alertRepo),
      new GenerateAlertsUseCase(txRepo, goalRepo, alertRepo, alertGenerator),
    ),
    crypto: new CryptoController(
      new AddCryptoAssetUseCase(cryptoRepo, idGen),
      new ListCryptoAssetsUseCase(cryptoRepo, txRepo),
      new UpdateCryptoPriceUseCase(cryptoRepo),
      new RemoveCryptoAssetUseCase(cryptoRepo),
    ),
    simulator: new SimulatorController(new RunSimulationUseCase(txRepo, simulator)),
    user: new UserController(
      new UpdateUserUseCase(userRepo, hashService),
      new GetUserProfileUseCase(userRepo),
      new ListUsersUseCase(userRepo),
    ),
    // 🌟 Controller de Compromissos e Injeção de Dependências Adicionados
    commitment: new CommitmentController(
      new CreateCommitmentUseCase(commitmentRepo),
      new ListCommitmentsUseCase(commitmentRepo),
      new PayCommitmentUseCase(commitmentRepo, txRepo),
      new DeleteCommitmentUseCase(commitmentRepo)
    ),
  };

  return { tokenService, controllers };
}