"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteGoalUseCase = exports.AddSavingsToGoalUseCase = exports.ListGoalsUseCase = exports.CreateGoalUseCase = void 0;
const goal_entity_1 = require("../../../domain/entities/goal.entity");
const money_vo_1 = require("../../../domain/value-objects/money.vo");
const domain_errors_1 = require("../../../domain/errors/domain.errors");
class CreateGoalUseCase {
    constructor(goalRepo, idGen) {
        this.goalRepo = goalRepo;
        this.idGen = idGen;
    }
    async execute(input) {
        const goal = goal_entity_1.Goal.create({ id: this.idGen.generate(), ...input });
        await this.goalRepo.save(goal);
        return goal.toJSON();
    }
}
exports.CreateGoalUseCase = CreateGoalUseCase;
class ListGoalsUseCase {
    constructor(goalRepo) {
        this.goalRepo = goalRepo;
    }
    async execute(userId) {
        const goals = await this.goalRepo.findByUserId(userId);
        return goals.map(g => g.toJSON());
    }
}
exports.ListGoalsUseCase = ListGoalsUseCase;
class AddSavingsToGoalUseCase {
    constructor(goalRepo) {
        this.goalRepo = goalRepo;
    }
    async execute(goalId, userId, amount) {
        const goal = await this.goalRepo.findById(goalId);
        if (!goal)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'Goal not found');
        if (!goal.belongsTo(userId))
            throw new domain_errors_1.BusinessRuleViolationError('FORBIDDEN', 'Access denied');
        goal.addSavings(money_vo_1.Money.create(amount));
        await this.goalRepo.update(goal);
        return goal.toJSON();
    }
}
exports.AddSavingsToGoalUseCase = AddSavingsToGoalUseCase;
class DeleteGoalUseCase {
    constructor(goalRepo) {
        this.goalRepo = goalRepo;
    }
    async execute(goalId, userId) {
        const goal = await this.goalRepo.findById(goalId);
        if (!goal)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'Goal not found');
        if (!goal.belongsTo(userId))
            throw new domain_errors_1.BusinessRuleViolationError('FORBIDDEN', 'Access denied');
        await this.goalRepo.delete(goalId);
    }
}
exports.DeleteGoalUseCase = DeleteGoalUseCase;
//# sourceMappingURL=goal.use-cases.js.map