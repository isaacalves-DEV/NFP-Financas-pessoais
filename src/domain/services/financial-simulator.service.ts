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
  projectedSavings: number[];  // one entry per month
  totalProjectedSavings: number;
  breakEvenMonth: number | null;
  summary: string;
}

export class FinancialSimulatorService {
  simulate(input: SimulationInput): SimulationResult {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyTx = input.transactions.filter(t => t.date >= startOfMonth);

    const income = input.monthlyIncomeOverride
      ?? monthlyTx.filter(t => t.isIncome()).reduce((s, t) => s + t.amount.amount, 0);

    const rawExpense = monthlyTx.filter(t => t.isExpense()).reduce((s, t) => s + t.amount.amount, 0);
    const expense = input.monthlyExpenseReductionPercent
      ? rawExpense * (1 - input.monthlyExpenseReductionPercent / 100)
      : rawExpense;

    const baseSaving = income - expense + (input.extraMonthlySaving ?? 0);
    const projections: number[] = [];
    let cumulative = 0;
    let breakEven: number | null = null;

    for (let m = 1; m <= input.monthsAhead; m++) {
      cumulative += baseSaving;
      projections.push(Math.round(cumulative * 100) / 100);
      if (breakEven === null && cumulative >= 0) breakEven = m;
    }

    return {
      currentMonthlyIncome: Math.round(income * 100) / 100,
      currentMonthlyExpense: Math.round(rawExpense * 100) / 100,
      currentMonthlySavings: Math.round(baseSaving * 100) / 100,
      projectedSavings: projections,
      totalProjectedSavings: projections[projections.length - 1] ?? 0,
      breakEvenMonth: breakEven,
      summary: baseSaving >= 0
        ? `Com a estratégia atual, você acumulará R$ ${(projections[projections.length - 1] ?? 0).toFixed(2)} em ${input.monthsAhead} meses.`
        : `Suas despesas superam a renda em R$ ${Math.abs(baseSaving).toFixed(2)}/mês. Considere reduzir gastos.`,
    };
  }
}
