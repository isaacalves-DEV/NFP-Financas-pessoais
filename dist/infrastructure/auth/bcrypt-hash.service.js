"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BcryptHashService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class BcryptHashService {
    constructor(rounds = 12) {
        this.rounds = rounds;
    }
    async hash(plain) {
        return bcryptjs_1.default.hash(plain, this.rounds);
    }
    async compare(plain, hash) {
        return bcryptjs_1.default.compare(plain, hash);
    }
}
exports.BcryptHashService = BcryptHashService;
//# sourceMappingURL=bcrypt-hash.service.js.map