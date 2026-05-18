import { IHashService } from '../../application/ports/services.ports';
export declare class BcryptHashService implements IHashService {
    private readonly rounds;
    constructor(rounds?: number);
    hash(plain: string): Promise<string>;
    compare(plain: string, hash: string): Promise<boolean>;
}
//# sourceMappingURL=bcrypt-hash.service.d.ts.map