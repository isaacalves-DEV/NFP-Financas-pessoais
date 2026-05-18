import { IUserRepository } from '../../../domain/ports/repositories.ports';
import { IHashService, ITokenService, IIdGenerator } from '../../ports/services.ports';
export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}
export interface RegisterOutput {
    id: string;
    name: string;
    email: string;
    role: string;
}
export declare class RegisterUserUseCase {
    private readonly userRepo;
    private readonly hashService;
    private readonly idGen;
    constructor(userRepo: IUserRepository, hashService: IHashService, idGen: IIdGenerator);
    execute(input: RegisterInput): Promise<RegisterOutput>;
}
export interface LoginInput {
    email: string;
    password: string;
}
export interface LoginOutput {
    accessToken: string;
    refreshToken: string;
    user: RegisterOutput;
}
export declare class LoginUseCase {
    private readonly userRepo;
    private readonly hashService;
    private readonly tokenService;
    constructor(userRepo: IUserRepository, hashService: IHashService, tokenService: ITokenService);
    execute(input: LoginInput): Promise<LoginOutput>;
}
export declare class RefreshTokenUseCase {
    private readonly userRepo;
    private readonly tokenService;
    constructor(userRepo: IUserRepository, tokenService: ITokenService);
    execute(refreshToken: string): Promise<{
        accessToken: string;
    }>;
}
//# sourceMappingURL=auth.use-cases.d.ts.map