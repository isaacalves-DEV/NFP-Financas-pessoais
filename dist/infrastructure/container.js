"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildContainer = buildContainer;
const uuid_1 = require("uuid");
const bcrypt_hash_service_1 = require("./auth/bcrypt-hash.service");
const jwt_token_service_1 = require("./auth/jwt-token.service");
const all_repositories_1 = require("./database/mysql/repositories/all.repositories");
const alert_generator_service_1 = require("../domain/services/alert-generator.service");
const financial_simulator_service_1 = require("../domain/services/financial-simulator.service");
const auth_use_cases_1 = require("../application/use-cases/auth/auth.use-cases");
const transaction_use_cases_1 = require("../application/use-cases/transactions/transaction.use-cases");
const goal_use_cases_1 = require("../application/use-cases/goals/goal.use-cases");
const alert_use_cases_1 = require("../application/use-cases/alerts/alert.use-cases");
const crypto_use_cases_1 = require("../application/use-cases/crypto/crypto.use-cases");
const simulator_use_case_1 = require("../application/use-cases/simulator/simulator.use-case");
const user_use_cases_1 = require("../application/use-cases/users/user.use-cases");
const controllers_1 = require("./http/controllers");
const idGen = { generate: () => (0, uuid_1.v4)() };
function buildContainer() {
    const hashService = new bcrypt_hash_service_1.BcryptHashService(Number(process.env.BCRYPT_ROUNDS ?? 12));
    const tokenService = new jwt_token_service_1.JwtTokenService(process.env.JWT_SECRET, process.env.JWT_REFRESH_SECRET, process.env.JWT_EXPIRES_IN ?? '7d', process.env.JWT_REFRESH_EXPIRES_IN ?? '30d');
    const userRepo = new all_repositories_1.MySQLUserRepository();
    const txRepo = new all_repositories_1.MySQLTransactionRepository();
    const goalRepo = new all_repositories_1.MySQLGoalRepository();
    const alertRepo = new all_repositories_1.MySQLAlertRepository();
    const cryptoRepo = new all_repositories_1.MySQLCryptoRepository();
    const alertGenerator = new alert_generator_service_1.AlertGeneratorService();
    const simulator = new financial_simulator_service_1.FinancialSimulatorService();
    const controllers = {
        auth: new controllers_1.AuthController(new auth_use_cases_1.RegisterUserUseCase(userRepo, hashService, idGen), new auth_use_cases_1.LoginUseCase(userRepo, hashService, tokenService), new auth_use_cases_1.RefreshTokenUseCase(userRepo, tokenService)),
        transaction: new controllers_1.TransactionController(new transaction_use_cases_1.CreateTransactionUseCase(txRepo, idGen), new transaction_use_cases_1.ListTransactionsUseCase(txRepo), new transaction_use_cases_1.DeleteTransactionUseCase(txRepo), new transaction_use_cases_1.GetUserBalanceUseCase(txRepo)),
        goal: new controllers_1.GoalController(new goal_use_cases_1.CreateGoalUseCase(goalRepo, idGen), new goal_use_cases_1.ListGoalsUseCase(goalRepo), new goal_use_cases_1.AddSavingsToGoalUseCase(goalRepo), new goal_use_cases_1.DeleteGoalUseCase(goalRepo)),
        alert: new controllers_1.AlertController(new alert_use_cases_1.ListAlertsUseCase(alertRepo), new alert_use_cases_1.MarkAlertAsReadUseCase(alertRepo), new alert_use_cases_1.GenerateAlertsUseCase(txRepo, goalRepo, alertRepo, alertGenerator)),
        crypto: new controllers_1.CryptoController(new crypto_use_cases_1.AddCryptoAssetUseCase(cryptoRepo, idGen), new crypto_use_cases_1.ListCryptoAssetsUseCase(cryptoRepo, txRepo), new crypto_use_cases_1.UpdateCryptoPriceUseCase(cryptoRepo), new crypto_use_cases_1.RemoveCryptoAssetUseCase(cryptoRepo)),
        simulator: new controllers_1.SimulatorController(new simulator_use_case_1.RunSimulationUseCase(txRepo, simulator)),
        user: new controllers_1.UserController(new user_use_cases_1.UpdateUserUseCase(userRepo, hashService), new user_use_cases_1.GetUserProfileUseCase(userRepo), new user_use_cases_1.ListUsersUseCase(userRepo)),
    };
    return { tokenService, controllers };
}
//# sourceMappingURL=container.js.map