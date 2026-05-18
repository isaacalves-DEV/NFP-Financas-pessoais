"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerateAlertsUseCase = exports.MarkAlertAsReadUseCase = exports.ListAlertsUseCase = void 0;
const alert_entity_1 = require("../../../domain/entities/alert.entity");
const domain_errors_1 = require("../../../domain/errors/domain.errors");
const uuid_1 = require("uuid");
class ListAlertsUseCase {
    constructor(alertRepo) {
        this.alertRepo = alertRepo;
    }
    async execute(userId, unreadOnly = false) {
        const alerts = await this.alertRepo.findByUserId(userId, unreadOnly);
        return alerts.map(a => a.toJSON());
    }
}
exports.ListAlertsUseCase = ListAlertsUseCase;
class MarkAlertAsReadUseCase {
    constructor(alertRepo) {
        this.alertRepo = alertRepo;
    }
    async execute(alertId, userId) {
        const alert = await this.alertRepo.findById(alertId);
        if (!alert)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'Alert not found');
        if (!alert.belongsTo(userId))
            throw new domain_errors_1.BusinessRuleViolationError('FORBIDDEN', 'Access denied');
        alert.markAsRead();
        await this.alertRepo.update(alert);
        return alert.toJSON();
    }
}
exports.MarkAlertAsReadUseCase = MarkAlertAsReadUseCase;
class GenerateAlertsUseCase {
    constructor(txRepo, goalRepo, alertRepo, generator) {
        this.txRepo = txRepo;
        this.goalRepo = goalRepo;
        this.alertRepo = alertRepo;
        this.generator = generator;
    }
    async execute(userId) {
        const [txResult, goals] = await Promise.all([
            this.txRepo.findByFilters({ userId, limit: 200 }),
            this.goalRepo.findActiveByUserId(userId),
        ]);
        const generated = this.generator.generate({
            userId,
            alertId: (0, uuid_1.v4)(),
            transactions: txResult.data,
            goals,
        });
        const saved = [];
        for (const g of generated) {
            const alert = alert_entity_1.Alert.create({ id: (0, uuid_1.v4)(), userId, ...g });
            await this.alertRepo.save(alert);
            saved.push(alert);
        }
        return saved.map(a => a.toJSON());
    }
}
exports.GenerateAlertsUseCase = GenerateAlertsUseCase;
//# sourceMappingURL=alert.use-cases.js.map