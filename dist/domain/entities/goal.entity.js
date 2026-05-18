"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Goal = void 0;
const money_vo_1 = require("../value-objects/money.vo");
const enums_vo_1 = require("../value-objects/enums.vo");
const domain_errors_1 = require("../errors/domain.errors");
class Goal {
    constructor(props) {
        this.props = props;
    }
    static create(input) {
        Goal.validateTitle(input.title);
        Goal.validateDeadline(input.deadline);
        // RN04: Metas devem ter valor e prazo definidos
        const targetAmount = money_vo_1.Money.create(input.targetAmount);
        if (targetAmount.isZero()) {
            throw new domain_errors_1.BusinessRuleViolationError('RN04', 'Goal target amount must be greater than zero');
        }
        return new Goal({
            id: input.id,
            userId: input.userId,
            title: input.title.trim(),
            targetAmount,
            currentAmount: money_vo_1.Money.zero(),
            deadline: input.deadline,
            status: enums_vo_1.GoalStatus.ACTIVE,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
    }
    static reconstitute(props) {
        return new Goal(props);
    }
    static validateTitle(title) {
        if (!title || typeof title !== 'string') {
            throw new domain_errors_1.InvalidValueError('title', 'must be provided');
        }
        if (title.trim().length < 3) {
            throw new domain_errors_1.InvalidValueError('title', 'must be at least 3 characters');
        }
        if (title.trim().length > 100) {
            throw new domain_errors_1.InvalidValueError('title', 'must be at most 100 characters');
        }
    }
    static validateDeadline(deadline) {
        if (!(deadline instanceof Date) || isNaN(deadline.getTime())) {
            throw new domain_errors_1.InvalidValueError('deadline', 'must be a valid date');
        }
        // RN04: prazo deve ser no futuro
        if (deadline <= new Date()) {
            throw new domain_errors_1.BusinessRuleViolationError('RN04', 'Goal deadline must be in the future');
        }
    }
    // --- Getters ---
    get id() { return this.props.id; }
    get userId() { return this.props.userId; }
    get title() { return this.props.title; }
    get targetAmount() { return this.props.targetAmount; }
    get currentAmount() { return this.props.currentAmount; }
    get deadline() { return this.props.deadline; }
    get status() { return this.props.status; }
    get createdAt() { return this.props.createdAt; }
    get updatedAt() { return this.props.updatedAt; }
    // --- Behaviours ---
    addSavings(amount) {
        if (this.props.status !== enums_vo_1.GoalStatus.ACTIVE) {
            throw new domain_errors_1.BusinessRuleViolationError('GOAL_INACTIVE', 'Cannot add savings to an inactive goal');
        }
        this.props.currentAmount = this.props.currentAmount.add(amount);
        this.props.updatedAt = new Date();
        // Auto-complete if target reached
        if (!this.props.currentAmount.isLessThan(this.props.targetAmount)) {
            this.props.status = enums_vo_1.GoalStatus.COMPLETED;
        }
    }
    cancel() {
        if (this.props.status === enums_vo_1.GoalStatus.COMPLETED) {
            throw new domain_errors_1.BusinessRuleViolationError('GOAL_COMPLETED', 'Cannot cancel a completed goal');
        }
        if (this.props.status === enums_vo_1.GoalStatus.CANCELLED) {
            throw new domain_errors_1.BusinessRuleViolationError('GOAL_CANCELLED', 'Goal is already cancelled');
        }
        this.props.status = enums_vo_1.GoalStatus.CANCELLED;
        this.props.updatedAt = new Date();
    }
    progressPercent() {
        if (this.props.targetAmount.isZero())
            return 0;
        return Math.min(100, Math.round((this.props.currentAmount.amount / this.props.targetAmount.amount) * 100));
    }
    isOverdue() {
        return this.props.status === enums_vo_1.GoalStatus.ACTIVE && this.props.deadline < new Date();
    }
    daysUntilDeadline() {
        const diff = this.props.deadline.getTime() - Date.now();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }
    belongsTo(userId) { return this.props.userId === userId; }
    toJSON() {
        return {
            id: this.props.id,
            userId: this.props.userId,
            title: this.props.title,
            targetAmount: this.props.targetAmount.amount,
            currentAmount: this.props.currentAmount.amount,
            progressPercent: this.progressPercent(),
            deadline: this.props.deadline,
            status: this.props.status,
            daysUntilDeadline: this.daysUntilDeadline(),
            createdAt: this.props.createdAt,
            updatedAt: this.props.updatedAt,
        };
    }
}
exports.Goal = Goal;
//# sourceMappingURL=goal.entity.js.map