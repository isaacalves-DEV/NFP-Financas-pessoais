"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefreshTokenUseCase = exports.LoginUseCase = exports.RegisterUserUseCase = void 0;
const user_entity_1 = require("../../../domain/entities/user.entity");
const domain_errors_1 = require("../../../domain/errors/domain.errors");
class RegisterUserUseCase {
    constructor(userRepo, hashService, idGen) {
        this.userRepo = userRepo;
        this.hashService = hashService;
        this.idGen = idGen;
    }
    async execute(input) {
        if (!input.password || input.password.length < 6) {
            throw new domain_errors_1.InvalidValueError('password', 'must be at least 6 characters');
        }
        const exists = await this.userRepo.existsByEmail(input.email);
        if (exists) {
            throw new domain_errors_1.BusinessRuleViolationError('DUPLICATE_EMAIL', 'Email already registered');
        }
        const passwordHash = await this.hashService.hash(input.password);
        const user = user_entity_1.User.create({ id: this.idGen.generate(), name: input.name, email: input.email, passwordHash });
        await this.userRepo.save(user);
        return { id: user.id, name: user.name, email: user.email.value, role: user.role };
    }
}
exports.RegisterUserUseCase = RegisterUserUseCase;
class LoginUseCase {
    constructor(userRepo, hashService, tokenService) {
        this.userRepo = userRepo;
        this.hashService = hashService;
        this.tokenService = tokenService;
    }
    async execute(input) {
        const user = await this.userRepo.findByEmail(input.email);
        if (!user || !user.isActive) {
            throw new domain_errors_1.BusinessRuleViolationError('INVALID_CREDENTIALS', 'Invalid email or password');
        }
        const valid = await this.hashService.compare(input.password, user.passwordHash);
        if (!valid) {
            throw new domain_errors_1.BusinessRuleViolationError('INVALID_CREDENTIALS', 'Invalid email or password');
        }
        const payload = { sub: user.id, email: user.email.value, role: user.role };
        return {
            accessToken: this.tokenService.generateAccessToken(payload),
            refreshToken: this.tokenService.generateRefreshToken(payload),
            user: { id: user.id, name: user.name, email: user.email.value, role: user.role },
        };
    }
}
exports.LoginUseCase = LoginUseCase;
// ── Refresh Token ─────────────────────────────────────────────────────────────
class RefreshTokenUseCase {
    constructor(userRepo, tokenService) {
        this.userRepo = userRepo;
        this.tokenService = tokenService;
    }
    async execute(refreshToken) {
        const payload = this.tokenService.verifyRefreshToken(refreshToken);
        const user = await this.userRepo.findById(payload.sub);
        if (!user || !user.isActive) {
            throw new domain_errors_1.BusinessRuleViolationError('INVALID_TOKEN', 'User not found or inactive');
        }
        const accessToken = this.tokenService.generateAccessToken({ sub: user.id, email: user.email.value, role: user.role });
        return { accessToken };
    }
}
exports.RefreshTokenUseCase = RefreshTokenUseCase;
//# sourceMappingURL=auth.use-cases.js.map