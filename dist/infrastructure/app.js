"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const routes_1 = require("./http/routes");
const auth_middleware_1 = require("./http/middlewares/auth.middleware");
function createApp(tokenService, controllers) {
    const app = (0, express_1.default)();
    app.use((0, helmet_1.default)({
        contentSecurityPolicy: false
    }));
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.use(express_1.default.urlencoded({ extended: true }));
    app.use((0, express_rate_limit_1.default)({
        windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
        max: Number(process.env.RATE_LIMIT_MAX ?? 100),
        standardHeaders: true,
        legacyHeaders: false,
    }));
    app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
    app.use(express_1.default.static('frontend'));
    app.use('/api', (0, routes_1.buildRouter)(tokenService, controllers));
    app.use(auth_middleware_1.errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map