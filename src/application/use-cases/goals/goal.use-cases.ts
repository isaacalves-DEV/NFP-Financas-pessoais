import { IGoalRepository } from '../../../domain/ports/repositories.ports';
import { IIdGenerator } from '../../ports/services.ports';
import { Goal } from '../../../domain/entities/goal.entity';
import { Money } from '../../../domain/value-objects/money.vo';
import { BusinessRuleViolationError } from '../../../domain/errors/domain.errors';

export class CreateGoalUseCase {
  constructor(private readonly goalRepo: IGoalRepository, private readonly idGen: IIdGenerator) {}

  async execute(input: { userId: string; title: string; targetAmount: number; deadline: Date }): Promise<object> {
    const goal = Goal.create({ id: this.idGen.generate(), ...input });
    await this.goalRepo.save(goal);
    return goal.toJSON();
  }
}

export class ListGoalsUseCase {
  constructor(private readonly goalRepo: IGoalRepository) {}

  async execute(userId: string): Promise<object[]> {
    const goals = await this.goalRepo.findByUserId(userId);
    return goals.map(g => g.toJSON());
  }
}

export class AddSavingsToGoalUseCase {
  constructor(private readonly goalRepo: IGoalRepository) {}

  async execute(goalId: string, userId: string, amount: number): Promise<object> {
    const goal = await this.goalRepo.findById(goalId);
    if (!goal) throw new BusinessRuleViolationError('NOT_FOUND', 'Goal not found');
    if (!goal.belongsTo(userId)) throw new BusinessRuleViolationError('FORBIDDEN', 'Access denied');
    goal.addSavings(Money.create(amount));
    await this.goalRepo.update(goal);
    return goal.toJSON();
  }
}

export class DeleteGoalUseCase {
  constructor(private readonly goalRepo: IGoalRepository) {}

  async execute(goalId: string, userId: string): Promise<void> {
    const goal = await this.goalRepo.findById(goalId);
    if (!goal) throw new BusinessRuleViolationError('NOT_FOUND', 'Goal not found');
    if (!goal.belongsTo(userId)) throw new BusinessRuleViolationError('FORBIDDEN', 'Access denied');
    await this.goalRepo.delete(goalId);
  }
}
