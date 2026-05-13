import { IUserRepository } from '../../../domain/ports/repositories.ports';
import { IHashService, ITokenService, IIdGenerator } from '../../ports/services.ports';
import { User } from '../../../domain/entities/user.entity';
import { BusinessRuleViolationError, InvalidValueError } from '../../../domain/errors/domain.errors';

// ── Register ─────────────────────────────────────────────────────────────────

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface RegisterOutput {
  id: string;
  name: string;
  email: string;
  role: string;
}

export class RegisterUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly hashService: IHashService,
    private readonly idGen: IIdGenerator,
  ) {}

  async execute(input: RegisterInput): Promise<RegisterOutput> {
    if (!input.password || input.password.length < 6) {
      throw new InvalidValueError('password', 'must be at least 6 characters');
    }

    const exists = await this.userRepo.existsByEmail(input.email);
    if (exists) {
      throw new BusinessRuleViolationError('DUPLICATE_EMAIL', 'Email already registered');
    }

    const passwordHash = await this.hashService.hash(input.password);
    const user = User.create({ id: this.idGen.generate(), name: input.name, email: input.email, passwordHash });

    await this.userRepo.save(user);

    return { id: user.id, name: user.name, email: user.email.value, role: user.role };
  }
}

// ── Login ─────────────────────────────────────────────────────────────────────

export interface LoginInput { email: string; password: string; }
export interface LoginOutput { accessToken: string; refreshToken: string; user: RegisterOutput; }

export class LoginUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly hashService: IHashService,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const user = await this.userRepo.findByEmail(input.email);
    if (!user || !user.isActive) {
      throw new BusinessRuleViolationError('INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const valid = await this.hashService.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new BusinessRuleViolationError('INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const payload = { sub: user.id, email: user.email.value, role: user.role };
    return {
      accessToken: this.tokenService.generateAccessToken(payload),
      refreshToken: this.tokenService.generateRefreshToken(payload),
      user: { id: user.id, name: user.name, email: user.email.value, role: user.role },
    };
  }
}

// ── Refresh Token ─────────────────────────────────────────────────────────────

export class RefreshTokenUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(refreshToken: string): Promise<{ accessToken: string }> {
    const payload = this.tokenService.verifyRefreshToken(refreshToken);
    const user = await this.userRepo.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new BusinessRuleViolationError('INVALID_TOKEN', 'User not found or inactive');
    }
    const accessToken = this.tokenService.generateAccessToken({ sub: user.id, email: user.email.value, role: user.role });
    return { accessToken };
  }
}
