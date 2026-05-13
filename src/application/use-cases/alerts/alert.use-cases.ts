import { IAlertRepository, ITransactionRepository, IGoalRepository } from '../../../domain/ports/repositories.ports';
import { AlertGeneratorService } from '../../../domain/services/alert-generator.service';
import { Alert } from '../../../domain/entities/alert.entity';
import { BusinessRuleViolationError } from '../../../domain/errors/domain.errors';
import { v4 as uuid } from 'uuid';

export class ListAlertsUseCase {
  constructor(private readonly alertRepo: IAlertRepository) {}

  async execute(userId: string, unreadOnly = false): Promise<object[]> {
    const alerts = await this.alertRepo.findByUserId(userId, unreadOnly);
    return alerts.map(a => a.toJSON());
  }
}

export class MarkAlertAsReadUseCase {
  constructor(private readonly alertRepo: IAlertRepository) {}

  async execute(alertId: string, userId: string): Promise<object> {
    const alert = await this.alertRepo.findById(alertId);
    if (!alert) throw new BusinessRuleViolationError('NOT_FOUND', 'Alert not found');
    if (!alert.belongsTo(userId)) throw new BusinessRuleViolationError('FORBIDDEN', 'Access denied');
    alert.markAsRead();
    await this.alertRepo.update(alert);
    return alert.toJSON();
  }
}

export class GenerateAlertsUseCase {
  constructor(
    private readonly txRepo: ITransactionRepository,
    private readonly goalRepo: IGoalRepository,
    private readonly alertRepo: IAlertRepository,
    private readonly generator: AlertGeneratorService,
  ) {}

  async execute(userId: string): Promise<object[]> {
    const [txResult, goals] = await Promise.all([
      this.txRepo.findByFilters({ userId, limit: 200 }),
      this.goalRepo.findActiveByUserId(userId),
    ]);

    const generated = this.generator.generate({
      userId,
      alertId: uuid(),
      transactions: txResult.data,
      goals,
    });

    const saved: Alert[] = [];
    for (const g of generated) {
      const alert = Alert.create({ id: uuid(), userId, ...g });
      await this.alertRepo.save(alert);
      saved.push(alert);
    }

    return saved.map(a => a.toJSON());
  }
}
