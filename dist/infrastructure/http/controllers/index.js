"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = exports.SimulatorController = exports.CryptoController = exports.AlertController = exports.GoalController = exports.TransactionController = exports.AuthController = void 0;
const zod_1 = require("zod");
// ── helpers ──────────────────────────────────────────────────────────────────
function ok(res, data, status = 200) {
    res.status(status).json({ success: true, data });
}
function fail(res, message, status = 400) {
    res.status(status).json({ success: false, error: message });
}
function handleError(err, res) {
    if (err instanceof zod_1.ZodError) {
        return fail(res, err.errors.map(e => e.message).join(', '), 422);
    }
    if (err instanceof Error) {
        const status = err.constructor.name === 'BusinessRuleViolationError' ? 409 :
            err.constructor.name === 'InvalidValueError' ? 422 :
                err.constructor.name === 'NotFoundError' ? 404 : 400;
        return fail(res, err.message, status);
    }
    return fail(res, 'Internal server error', 500);
}
// ── Auth Controller ───────────────────────────────────────────────────────────
class AuthController {
    constructor(register, login, refresh) {
        this.register = register;
        this.login = login;
        this.refresh = refresh;
    }
    async handleRegister(req, res) {
        try {
            const data = await this.register.execute(req.body);
            ok(res, data, 201);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleLogin(req, res) {
        try {
            const data = await this.login.execute(req.body);
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleRefresh(req, res) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken)
                return fail(res, 'refreshToken is required');
            const data = await this.refresh.execute(refreshToken);
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleMe(req, res) {
        ok(res, req.user);
    }
}
exports.AuthController = AuthController;
// ── Transaction Controller ────────────────────────────────────────────────────
class TransactionController {
    constructor(create, list, remove, balance) {
        this.create = create;
        this.list = list;
        this.remove = remove;
        this.balance = balance;
    }
    async handleCreate(req, res) {
        try {
            const userId = req.user.sub;
            const body = req.body;
            const data = await this.create.execute({ ...body, userId });
            ok(res, data, 201);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleList(req, res) {
        try {
            const userId = req.user.sub;
            const { type, category, startDate, endDate, page, limit } = req.query;
            const data = await this.list.execute({
                userId,
                type,
                category,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                page: page ? Number(page) : 1,
                limit: limit ? Number(limit) : 20,
            });
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleDelete(req, res) {
        try {
            const userId = req.user.sub;
            // Corrigido: Passando id e userId como dois argumentos separados por vírgula
            await this.remove.execute(req.params.id, userId);
            ok(res, { deleted: true });
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleBalance(req, res) {
        try {
            const userId = req.user.sub;
            console.log('BALANCE userId:', userId);
            const data = await this.balance.execute(userId);
            console.log('BALANCE data:', data);
            ok(res, data);
        }
        catch (e) {
            console.error('BALANCE ERROR:', e);
            handleError(e, res);
        }
    }
}
exports.TransactionController = TransactionController;
// ── Goal Controller ───────────────────────────────────────────────────────────
class GoalController {
    constructor(create, list, addSavings, remove) {
        this.create = create;
        this.list = list;
        this.addSavings = addSavings;
        this.remove = remove;
    }
    async handleCreate(req, res) {
        try {
            const userId = req.user.sub;
            const body = req.body;
            if (body.deadline)
                body.deadline = new Date(body.deadline);
            const data = await this.create.execute({ ...body, userId });
            ok(res, data, 201);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleList(req, res) {
        try {
            const userId = req.user.sub;
            console.log('ALERT LIST userId:', userId);
            const unreadOnly = req.query.unreadOnly === 'true';
            const data = await this.list.execute(userId);
            ok(res, data);
        }
        catch (e) {
            console.error('ALERT ERROR:', e);
            handleError(e, res);
        }
    }
    async handleAddSavings(req, res) {
        try {
            const userId = req.user.sub;
            const data = await this.addSavings.execute(userId, req.params.id, Number(req.body.amount));
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleDelete(req, res) {
        try {
            const userId = req.user.sub;
            await this.remove.execute(userId, req.params.id);
            ok(res, { deleted: true });
        }
        catch (e) {
            handleError(e, res);
        }
    }
}
exports.GoalController = GoalController;
// ── Alert Controller ──────────────────────────────────────────────────────────
class AlertController {
    constructor(list, markRead, generate) {
        this.list = list;
        this.markRead = markRead;
        this.generate = generate;
    }
    async handleList(req, res) {
        try {
            const userId = req.user.sub;
            const unreadOnly = req.query.unreadOnly === 'true';
            const data = await this.list.execute(userId, unreadOnly);
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleMarkRead(req, res) {
        try {
            const userId = req.user.sub;
            await this.markRead.execute(userId, req.params.id);
            ok(res, { updated: true });
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleMarkAllRead(req, res) {
        try {
            const userId = req.user.sub;
            const alerts = await this.list.execute(userId, true);
            const items = alerts.alerts ?? alerts;
            await Promise.all((Array.isArray(items) ? items : []).map((a) => this.markRead.execute(userId, a.id)));
            ok(res, { updated: true });
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleGenerate(req, res) {
        try {
            const userId = req.user.sub;
            const data = await this.generate.execute(userId);
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
}
exports.AlertController = AlertController;
// ── Crypto Controller ─────────────────────────────────────────────────────────
class CryptoController {
    constructor(add, list, update, remove) {
        this.add = add;
        this.list = list;
        this.update = update;
        this.remove = remove;
    }
    async handleAdd(req, res) {
        try {
            const userId = req.user.sub;
            const data = await this.add.execute({ ...req.body, userId });
            ok(res, data, 201);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleList(req, res) {
        try {
            const userId = req.user.sub;
            const data = await this.list.execute(userId);
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleUpdatePrice(req, res) {
        try {
            const userId = req.user.sub;
            const data = await this.update.execute(userId, req.params.id, Number(req.body.currentPrice));
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleRemove(req, res) {
        try {
            const userId = req.user.sub;
            await this.remove.execute(userId, req.params.id);
            ok(res, { deleted: true });
        }
        catch (e) {
            handleError(e, res);
        }
    }
}
exports.CryptoController = CryptoController;
// ── Simulator Controller ──────────────────────────────────────────────────────
class SimulatorController {
    constructor(simulate) {
        this.simulate = simulate;
    }
    async handleSimulate(req, res) {
        try {
            const userId = req.user.sub;
            const { monthlySavings, months, annualRate, initialAmount } = req.body;
            const data = await this.simulate.execute({
                userId,
                extraMonthlySaving: monthlySavings,
                monthsAhead: months,
                monthlyExpenseReductionPercent: annualRate,
            });
            ok(res, data);
        }
        catch (e) {
            console.error('SIMULATOR ERROR:', e);
            handleError(e, res);
        }
    }
}
exports.SimulatorController = SimulatorController;
// ── User Controller ───────────────────────────────────────────────────────────
class UserController {
    constructor(update, profile, listAll) {
        this.update = update;
        this.profile = profile;
        this.listAll = listAll;
    }
    async handleProfile(req, res) {
        try {
            const userId = req.user.sub;
            const data = await this.profile.execute(userId);
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleUpdate(req, res) {
        try {
            const userId = req.user.sub;
            const data = await this.update.execute(userId, req.body);
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
    async handleList(req, res) {
        try {
            const data = await this.listAll.execute({});
            ok(res, data);
        }
        catch (e) {
            handleError(e, res);
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=index.js.map