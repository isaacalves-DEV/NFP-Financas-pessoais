import { IUserRepository } from '../../../domain/ports/repositories.ports';
import { IHashService } from '../../ports/services.ports';
export declare class UpdateUserUseCase {
    private readonly userRepo;
    private readonly hashService;
    constructor(userRepo: IUserRepository, hashService: IHashService);
    execute(userId: string, input: {
        name?: string;
        password?: string;
    }): Promise<object>;
}
export declare class GetUserProfileUseCase {
    private readonly userRepo;
    constructor(userRepo: IUserRepository);
    execute(userId: string): Promise<object>;
}
export declare class ListUsersUseCase {
    private readonly userRepo;
    constructor(userRepo: IUserRepository);
    execute(filters?: {
        role?: string;
        isActive?: boolean;
    }): Promise<object[]>;
}
//# sourceMappingURL=user.use-cases.d.ts.map