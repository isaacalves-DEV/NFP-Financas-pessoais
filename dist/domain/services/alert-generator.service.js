"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertGeneratorService = void 0;
const enums_vo_1 = require("../value-objects/enums.vo");
class AlertGeneratorService {
    constructor() {
        this.HIGH_SPENDING_THRESHOLD = 0.8; // 80% of income
    }
    generate(input) {
        const alerts = [];
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthlyTx = input.transactions.filter(t => t.date >= startOfMonth);
        const totalIncome = monthlyTx
            .filter(t => t.isIncome())
            .reduce((sum, t) => sum + t.amount.amount, 0);
        const totalExpense = monthlyTx
            .filter(t => t.isExpense())
            .reduce((sum, t) => sum + t.amount.amount, 0);
        // High spending alert
        if (totalIncome > 0 && totalExpense >= totalIncome * this.HIGH_SPENDING_THRESHOLD) {
            const percent = Math.round((totalExpense / totalIncome) * 100);
            alerts.push({
                type: enums_vo_1.AlertType.HIGH_SPENDING,
                title: 'Gastos elevados este mês',
                message: `Você já gastou ${percent}% da sua renda mensal (R$ ${totalExpense.toFixed(2)} de R$ ${totalIncome.toFixed(2)}).`,
                metadata: { totalIncome, totalExpense, percent },
            });
        }
        // Yearly projection alert (RN03 example)
        if (totalExpense > 0) {
            const monthlyWaste = totalExpense;
            const yearlyProjection = monthlyWaste * 12;
            if (yearlyProjection > 1000) {
                alerts.push({
                    type: enums_vo_1.AlertType.BUDGET_EXCEEDED,
                    title: 'Projeção anual de gastos',
                    message: `Se mantiver o ritmo atual, você gastará R$ ${yearlyProjection.toFixed(2)} em 12 meses.`,
                    metadata: { monthlyExpense: totalExpense, yearlyProjection },
                });
            }
        }
        // Goal alerts
        for (const goal of input.goals) {
            if (goal.isOverdue()) {
                alerts.push({
                    type: enums_vo_1.AlertType.GOAL_DEADLINE,
                    title: `Meta "${goal.title}" vencida`,
                    message: `Sua meta "${goal.title}" venceu. Progresso: ${goal.progressPercent()}%.`,
                    metadata: { goalId: goal.id, progress: goal.progressPercent() },
                });
            }
            else if (goal.daysUntilDeadline() <= 7 && goal.progressPercent() < 100) {
                alerts.push({
                    type: enums_vo_1.AlertType.GOAL_DEADLINE,
                    title: `Meta "${goal.title}" se aproximando`,
                    message: `Faltam ${goal.daysUntilDeadline()} dias para sua meta. Progresso: ${goal.progressPercent()}%.`,
                    metadata: { goalId: goal.id, daysLeft: goal.daysUntilDeadline(), progress: goal.progressPercent() },
                });
            }
        }
        return alerts;
    }
}
exports.AlertGeneratorService = AlertGeneratorService;
//# sourceMappingURL=alert-generator.service.js.map