import { ITransactionRepository } from '../../../domain/ports/repositories.ports';
import { FinancialSimulatorService, SimulationResult } from '../../../domain/services/financial-simulator.service';

export interface RunSimulationInput {
  userId: string;
  monthlyIncomeOverride?: number;
  monthlyExpenseReductionPercent?: number;
  monthsAhead?: number;
  extraMonthlySaving?: number;
  
  annualInterestRate?: number;
  initialAmount?: number;
}

export class RunSimulationUseCase {
  constructor(
    private readonly txRepo: ITransactionRepository,
    private readonly simulator: FinancialSimulatorService,
  ) {}

  async execute(input: RunSimulationInput): Promise<SimulationResult> {
    const result = await this.txRepo.findByFilters({ userId: input.userId, limit: 500 });
    
    return this.simulator.simulate({
      transactions: result.data,
      monthlyIncomeOverride: input.monthlyIncomeOverride,
      monthlyExpenseReductionPercent: input.monthlyExpenseReductionPercent,
      monthsAhead: input.monthsAhead ?? 12,
      extraMonthlySaving: input.extraMonthlySaving,
      
      annualInterestRate: input.annualInterestRate,
      initialAmount: input.initialAmount,
    });
  }
}