import { ITransactionRepository } from '../../../domain/ports/repositories.ports';
import { FinancialSimulatorService, SimulationResult } from '../../../domain/services/financial-simulator.service';
export interface RunSimulationInput {
    userId: string;
    monthlyIncomeOverride?: number;
    monthlyExpenseReductionPercent?: number;
    monthsAhead?: number;
    extraMonthlySaving?: number;
}
export declare class RunSimulationUseCase {
    private readonly txRepo;
    private readonly simulator;
    constructor(txRepo: ITransactionRepository, simulator: FinancialSimulatorService);
    execute(input: RunSimulationInput): Promise<SimulationResult>;
}
//# sourceMappingURL=simulator.use-case.d.ts.map