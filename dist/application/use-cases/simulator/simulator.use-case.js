"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RunSimulationUseCase = void 0;
class RunSimulationUseCase {
    constructor(txRepo, simulator) {
        this.txRepo = txRepo;
        this.simulator = simulator;
    }
    async execute(input) {
        const result = await this.txRepo.findByFilters({ userId: input.userId, limit: 500 });
        return this.simulator.simulate({
            transactions: result.data,
            monthlyIncomeOverride: input.monthlyIncomeOverride,
            monthlyExpenseReductionPercent: input.monthlyExpenseReductionPercent,
            monthsAhead: input.monthsAhead ?? 12,
            extraMonthlySaving: input.extraMonthlySaving,
        });
    }
}
exports.RunSimulationUseCase = RunSimulationUseCase;
//# sourceMappingURL=simulator.use-case.js.map