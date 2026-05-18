import { IAlertRepository, ITransactionRepository, IGoalRepository } from '../../../domain/ports/repositories.ports';
import { AlertGeneratorService } from '../../../domain/services/alert-generator.service';
export declare class ListAlertsUseCase {
    private readonly alertRepo;
    constructor(alertRepo: IAlertRepository);
    execute(userId: string, unreadOnly?: boolean): Promise<object[]>;
}
export declare class MarkAlertAsReadUseCase {
    private readonly alertRepo;
    constructor(alertRepo: IAlertRepository);
    execute(alertId: string, userId: string): Promise<object>;
}
export declare class GenerateAlertsUseCase {
    private readonly txRepo;
    private readonly goalRepo;
    private readonly alertRepo;
    private readonly generator;
    constructor(txRepo: ITransactionRepository, goalRepo: IGoalRepository, alertRepo: IAlertRepository, generator: AlertGeneratorService);
    execute(userId: string): Promise<object[]>;
}
//# sourceMappingURL=alert.use-cases.d.ts.map