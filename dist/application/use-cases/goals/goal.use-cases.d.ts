import { IGoalRepository } from '../../../domain/ports/repositories.ports';
import { IIdGenerator } from '../../ports/services.ports';
export declare class CreateGoalUseCase {
    private readonly goalRepo;
    private readonly idGen;
    constructor(goalRepo: IGoalRepository, idGen: IIdGenerator);
    execute(input: {
        userId: string;
        title: string;
        targetAmount: number;
        deadline: Date;
    }): Promise<object>;
}
export declare class ListGoalsUseCase {
    private readonly goalRepo;
    constructor(goalRepo: IGoalRepository);
    execute(userId: string): Promise<object[]>;
}
export declare class AddSavingsToGoalUseCase {
    private readonly goalRepo;
    constructor(goalRepo: IGoalRepository);
    execute(goalId: string, userId: string, amount: number): Promise<object>;
}
export declare class DeleteGoalUseCase {
    private readonly goalRepo;
    constructor(goalRepo: IGoalRepository);
    execute(goalId: string, userId: string): Promise<void>;
}
//# sourceMappingURL=goal.use-cases.d.ts.map