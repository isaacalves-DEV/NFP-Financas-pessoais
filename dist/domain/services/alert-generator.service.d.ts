import { Transaction } from '../entities/transaction.entity';
import { Goal } from '../entities/goal.entity';
import { AlertType } from '../value-objects/enums.vo';
export interface AlertGeneratorInput {
    userId: string;
    alertId: string;
    transactions: Transaction[];
    goals: Goal[];
}
export interface GeneratedAlert {
    type: AlertType;
    title: string;
    message: string;
    metadata: Record<string, unknown>;
}
export declare class AlertGeneratorService {
    private readonly HIGH_SPENDING_THRESHOLD;
    generate(input: AlertGeneratorInput): GeneratedAlert[];
}
//# sourceMappingURL=alert-generator.service.d.ts.map