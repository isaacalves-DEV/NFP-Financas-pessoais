import { Transaction } from '../entities/transaction.entity';
export interface SimulationInput {
    transactions: Transaction[];
    monthlyIncomeOverride?: number;
    monthlyExpenseReductionPercent?: number;
    monthsAhead: number;
    extraMonthlySaving?: number;
}
export interface SimulationResult {
    currentMonthlyIncome: number;
    currentMonthlyExpense: number;
    currentMonthlySavings: number;
    projectedSavings: number[];
    totalProjectedSavings: number;
    breakEvenMonth: number | null;
    summary: string;
}
export declare class FinancialSimulatorService {
    simulate(input: SimulationInput): SimulationResult;
}
//# sourceMappingURL=financial-simulator.service.d.ts.map