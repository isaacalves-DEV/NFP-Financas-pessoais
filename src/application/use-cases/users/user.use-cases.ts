import { IUserRepository } from '../../../domain/ports/repositories.ports';
import { IHashService } from '../../ports/services.ports';
import { BusinessRuleViolationError, InvalidValueError } from '../../../domain/errors/domain.errors';

export class UpdateUserUseCase {
  constructor(private readonly userRepo: IUserRepository, private readonly hashService: IHashService) {}

  async execute(userId: string, input: { name?: string; password?: string }): Promise<object> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new BusinessRuleViolationError('NOT_FOUND', 'User not found');

    if (input.name) user.updateName(input.name);
    if (input.password) {
      if (input.password.length < 6) throw new InvalidValueError('password', 'must be at least 6 characters');
      const hash = await this.hashService.hash(input.password);
      user.updatePassword(hash);
    }

    await this.userRepo.update(user);
    return user.toJSON();
  }
}

export class GetUserProfileUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(userId: string): Promise<object> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new BusinessRuleViolationError('NOT_FOUND', 'User not found');
    return user.toJSON();
  }
}

export class ListUsersUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(filters?: { role?: string; isActive?: boolean }): Promise<object[]> {
    const users = await this.userRepo.findAll(filters);
    return users.map(u => u.toJSON());
  }
}
