"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = exports.SimulatorController = exports.CryptoController = exports.AlertController = exports.GoalController = exports.TransactionController = exports.AuthController = void 0;
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
// ── Auth Controller ──────────────────────────────────────────────────────────
class AuthController {
    constructor(register, login, refresh) {
        this.register = register;
        this.login = login;
        this.refresh = refresh;
        this.handleRegister = wrap(async (req, res) => {
            const data = await this.register.execute(req.body);
            return ok(res, data, 201);
        });
        this.handleLogin = wrap(async (req, res) => {
            const data = await this.login.execute(req.body);
            return ok(res, data);
        });
        this.handleRefresh = wrap(async (req, res) => {
            const { refreshToken } = req.body;
            const data = await this.refresh.execute(refreshToken);
            return ok(res, data);
        });
    }
}
exports.AuthController = AuthController;
// ── Transaction Controller ───────────────────────────────────────────────────
class TransactionController {
    constructor(create, list, remove, balance) {
        this.create = create;
        this.list = list;
        this.remove = remove;
        this.balance = balance;
        this.handleCreate = wrap(async (req, res) => {
            const data = await this.create.execute({ ...req.body, userId: req.user.id });
            return ok(res, data, 201);
        });
        this.handleList = wrap(async (req, res) => {
            const { type, category, startDate, endDate, page, limit } = req.query;
            const data = await this.list.execute({
                userId: req.user.id, type, category,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                page: page ? Number(page) : 1,
                limit: limit ? Number(limit) : 20,
            });
            return ok(res, data);
        });
        this.handleDelete = wrap(async (req, res) => {
            await this.remove.execute(req.params.id, req.user.id);
            return res.status(204).send();
        });
        this.handleBalance = wrap(async (req, res) => {
            const { startDate, endDate } = req.query;
            const data = await this.balance.execute(req.user.id, startDate ? new Date(startDate) : undefined, endDate ? new Date(endDate) : undefined);
            return ok(res, data);
        });
    }
}
exports.TransactionController = TransactionController;
// ── Goal Controller ──────────────────────────────────────────────────────────
class GoalController {
    constructor(create, list, addSavings, remove) {
        this.create = create;
        this.list = list;
        this.addSavings = addSavings;
        this.remove = remove;
        this.handleCreate = wrap(async (req, res) => {
            const data = await this.create.execute({ ...req.body, userId: req.user.id, deadline: new Date(req.body.deadline) });
            return ok(res, data, 201);
        });
        this.handleList = wrap(async (req, res) => {
            const data = await this.list.execute(req.user.id);
            return ok(res, data);
        });
        this.handleAddSavings = wrap(async (req, res) => {
            const data = await this.addSavings.execute(req.params.id, req.user.id, Number(req.body.amount));
            return ok(res, data);
        });
        this.handleDelete = wrap(async (req, res) => {
            await this.remove.execute(req.params.id, req.user.id);
            return res.status(204).send();
        });
    }
}
exports.GoalController = GoalController;
// ── Alert Controller ─────────────────────────────────────────────────────────
class AlertController {
    constructor(list, markRead, generate) {
        this.list = list;
        this.markRead = markRead;
        this.generate = generate;
        this.handleList = wrap(async (req, res) => {
            const unreadOnly = req.query.unread === 'true';
            const data = await this.list.execute(req.user.id, unreadOnly);
            return ok(res, data);
        });
        this.handleMarkRead = wrap(async (req, res) => {
            const data = await this.markRead.execute(req.params.id, req.user.id);
            return ok(res, data);
        });
        this.handleGenerate = wrap(async (req, res) => {
            const data = await this.generate.execute(req.user.id);
            return ok(res, data);
        });
    }
}
exports.AlertController = AlertController;
// ── Crypto Controller ─────────────────────────────────────────────────────────
class CryptoController {
    constructor(add, list, updatePrice, remove) {
        this.add = add;
        this.list = list;
        this.updatePrice = updatePrice;
        this.remove = remove;
        this.handleAdd = wrap(async (req, res) => {
            const data = await this.add.execute({ ...req.body, userId: req.user.id });
            return ok(res, data, 201);
        });
        this.handleList = wrap(async (req, res) => {
            const data = await this.list.execute(req.user.id);
            return ok(res, data);
        });
        this.handleUpdatePrice = wrap(async (req, res) => {
            const data = await this.updatePrice.execute(req.params.id, req.user.id, Number(req.body.currentPrice));
            return ok(res, data);
        });
        this.handleRemove = wrap(async (req, res) => {
            await this.remove.execute(req.params.id, req.user.id);
            return res.status(204).send();
        });
    }
}
exports.CryptoController = CryptoController;
// ── Simulator Controller ──────────────────────────────────────────────────────
class SimulatorController {
    constructor(simulate) {
        this.simulate = simulate;
        this.handleSimulate = wrap(async (req, res) => {
            const data = await this.simulate.execute({ ...req.body, userId: req.user.id });
            return ok(res, data);
        });
    }
}
exports.SimulatorController = SimulatorController;
// ── User Controller ───────────────────────────────────────────────────────────
class UserController {
    constructor(update, profile, listAll) {
        this.update = update;
        this.profile = profile;
        this.listAll = listAll;
        this.handleProfile = wrap(async (req, res) => {
            const data = await this.profile.execute(req.user.id);
            return ok(res, data);
        });
        this.handleUpdate = wrap(async (req, res) => {
            const data = await this.update.execute(req.user.id, req.body);
            return ok(res, data);
        });
        this.handleListAll = wrap(async (req, res) => {
            const data = await this.listAll.execute(req.query);
            return ok(res, data);
        });
    }
}
exports.UserController = UserController;
//# sourceMappingURL=index.js.map