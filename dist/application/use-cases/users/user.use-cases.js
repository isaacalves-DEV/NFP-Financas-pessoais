"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListUsersUseCase = exports.GetUserProfileUseCase = exports.UpdateUserUseCase = void 0;
const domain_errors_1 = require("../../../domain/errors/domain.errors");
class UpdateUserUseCase {
    constructor(userRepo, hashService) {
        this.userRepo = userRepo;
        this.hashService = hashService;
    }
    async execute(userId, input) {
        const user = await this.userRepo.findById(userId);
        if (!user)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'User not found');
        if (input.name)
            user.updateName(input.name);
        if (input.password) {
            if (input.password.length < 6)
                throw new domain_errors_1.InvalidValueError('password', 'must be at least 6 characters');
            const hash = await this.hashService.hash(input.password);
            user.updatePassword(hash);
        }
        await this.userRepo.update(user);
        return user.toJSON();
    }
}
exports.UpdateUserUseCase = UpdateUserUseCase;
class GetUserProfileUseCase {
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(userId) {
        const user = await this.userRepo.findById(userId);
        if (!user)
            throw new domain_errors_1.BusinessRuleViolationError('NOT_FOUND', 'User not found');
        return user.toJSON();
    }
}
exports.GetUserProfileUseCase = GetUserProfileUseCase;
class ListUsersUseCase {
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(filters) {
        const users = await this.userRepo.findAll(filters);
        return users.map(u => u.toJSON());
    }
}
exports.ListUsersUseCase = ListUsersUseCase;
//# sourceMappingURL=user.use-cases.js.map