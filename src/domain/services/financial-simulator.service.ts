import { Transaction } from '../entities/transaction.entity';

export interface SimulationInput {
  transactions: Transaction[];
  monthlyIncomeOverride?: number;
  monthlyExpenseReductionPercent?: number;
  monthsAhead: number;
  extraMonthlySaving?: number;

  // 🌟 ADICIONADO: Contratos para receber os juros e aporte inicial
  annualInterestRate?: number;
  initialAmount?: number;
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

    console.log("=== DADOS QUE CHEGARAM NO SERVIÇO DE DOMÍNIO ===", {
      monthsAhead: input.monthsAhead,
      extraMonthlySaving: input.extraMonthlySaving,
      annualInterestRate: input.annualInterestRate, // Veja se não está chegando undefined!
      initialAmount: input.initialAmount
    });

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyTx = input.transactions.filter(t => t.date >= startOfMonth);

    const income = input.monthlyIncomeOverride
      ?? monthlyTx.filter(t => t.isIncome()).reduce((s, t) => s + t.amount.amount, 0);

    const rawExpense = monthlyTx.filter(t => t.isExpense()).reduce((s, t) => s + t.amount.amount, 0);
    const expense = input.monthlyExpenseReductionPercent
      ? rawExpense * (1 - input.monthlyExpenseReductionPercent / 100)
      : rawExpense;

    const baseSaving = input.extraMonthlySaving ?? 0;
    
    // 🛠️ CORREÇÃO DA TAXA: Transforma a porcentagem inteira (ex: 12) em decimal (0.12) e divide por 12 meses
    const annualRate = input.annualInterestRate ?? 0;
    const monthlyRate = annualRate > 0 ? (annualRate / 100) / 12 : 0;

    // 🛠️ CORREÇÃO DO ACUMULADO: Inicia o saldo com o Aporte Inicial em vez de zero
    let cumulative = input.initialAmount ?? 0;
    
    const projections: number[] = [];
    let breakEven: number | null = null;

    console.log("=== ANÁLISE DO MONTE MENSAL ===");
    console.log("Renda do banco (income):", income);
    console.log("Gastos do banco (expense):", expense);
    console.log("Economia final usada por mês (baseSaving):", baseSaving);

    for (let m = 1; m <= input.monthsAhead; m++) {
      // 1. O montante que já estava acumulado rende os juros do mês corrente
      cumulative = cumulative * (1 + monthlyRate);
      
      // 2. Depois soma o aporte mensal guardado no período
      cumulative += baseSaving;
      
      projections.push(Math.round(cumulative * 100) / 100);
      if (breakEven === null && cumulative >= 0) breakEven = m;
    }

    const totalProjected = projections[projections.length - 1] ?? 0;

    return {
      currentMonthlyIncome: Math.round(income * 100) / 100,
      currentMonthlyExpense: Math.round(rawExpense * 100) / 100,
      currentMonthlySavings: Math.round(baseSaving * 100) / 100,
      projectedSavings: projections,
      totalProjectedSavings: totalProjected,
      breakEvenMonth: breakEven,
      summary: totalProjected > 0
        ? `Com a estratégia atual, você acumulará R$ ${totalProjected.toFixed(2)} em ${input.monthsAhead} meses.`
        : `Suas despesas superam a renda em R$ ${Math.abs(baseSaving).toFixed(2)}/mês. Considere reduzir gastos.`,
    };
  }
}