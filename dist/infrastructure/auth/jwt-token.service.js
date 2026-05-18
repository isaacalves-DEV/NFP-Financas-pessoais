"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtTokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const domain_errors_1 = require("../../domain/errors/domain.errors");
class JwtTokenService {
    constructor(secret, refreshSecret, expiresIn = '7d', refreshExpiresIn = '30d') {
        this.secret = secret;
        this.refreshSecret = refreshSecret;
        this.expiresIn = expiresIn;
        this.refreshExpiresIn = refreshExpiresIn;
    }
    generateAccessToken(payload) {
        return jsonwebtoken_1.default.sign({ ...payload, type: 'access' }, this.secret, { expiresIn: this.expiresIn });
    }
    generateRefreshToken(payload) {
        return jsonwebtoken_1.default.sign({ ...payload, type: 'refresh' }, this.refreshSecret, { expiresIn: this.refreshExpiresIn });
    }
    verifyAccessToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, this.secret);
        }
        catch {
            throw new domain_errors_1.BusinessRuleViolationError('INVALID_TOKEN', 'Access token is invalid or expired');
        }
    }
    verifyRefreshToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, this.refreshSecret);
        }
        catch {
            throw new domain_errors_1.BusinessRuleViolationError('INVALID_TOKEN', 'Refresh token is invalid or expired');
        }
    }
}
exports.JwtTokenService = JwtTokenService;
//# sourceMappingURL=jwt-token.service.js.map