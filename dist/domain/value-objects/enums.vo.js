"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionTypeVO = exports.GoalStatus = exports.AlertType = exports.UserRole = exports.TransactionCategory = exports.TransactionType = void 0;
const domain_errors_1 = require("../errors/domain.errors");
var TransactionType;
(function (TransactionType) {
    TransactionType["INCOME"] = "income";
    TransactionType["EXPENSE"] = "expense";
})(TransactionType || (exports.TransactionType = TransactionType = {}));
var TransactionCategory;
(function (TransactionCategory) {
    TransactionCategory["FOOD"] = "food";
    TransactionCategory["TRANSPORT"] = "transport";
    TransactionCategory["HEALTH"] = "health";
    TransactionCategory["EDUCATION"] = "education";
    TransactionCategory["ENTERTAINMENT"] = "entertainment";
    TransactionCategory["HOUSING"] = "housing";
    TransactionCategory["CLOTHING"] = "clothing";
    TransactionCategory["SALARY"] = "salary";
    TransactionCategory["INVESTMENT"] = "investment";
    TransactionCategory["OTHER"] = "other";
})(TransactionCategory || (exports.TransactionCategory = TransactionCategory = {}));
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "admin";
    UserRole["USER"] = "user";
})(UserRole || (exports.UserRole = UserRole = {}));
var AlertType;
(function (AlertType) {
    AlertType["HIGH_SPENDING"] = "high_spending";
    AlertType["GOAL_REACHED"] = "goal_reached";
    AlertType["GOAL_DEADLINE"] = "goal_deadline";
    AlertType["BUDGET_EXCEEDED"] = "budget_exceeded";
})(AlertType || (exports.AlertType = AlertType = {}));
var GoalStatus;
(function (GoalStatus) {
    GoalStatus["ACTIVE"] = "active";
    GoalStatus["COMPLETED"] = "completed";
    GoalStatus["CANCELLED"] = "cancelled";
})(GoalStatus || (exports.GoalStatus = GoalStatus = {}));
class TransactionTypeVO {
    constructor(value) {
        this._value = value;
    }
    static create(value) {
        const valid = Object.values(TransactionType);
        if (!valid.includes(value)) {
            throw new domain_errors_1.InvalidValueError('transactionType', `must be one of: ${valid.join(', ')}`);
        }
        return new TransactionTypeVO(value);
    }
    get value() {
        return this._value;
    }
    isIncome() {
        return this._value === TransactionType.INCOME;
    }
    isExpense() {
        return this._value === TransactionType.EXPENSE;
    }
}
exports.TransactionTypeVO = TransactionTypeVO;
//# sourceMappingURL=enums.vo.js.map