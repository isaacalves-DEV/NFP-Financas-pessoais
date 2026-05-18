export declare class Money {
    private readonly _amount;
    private readonly _currency;
    private constructor();
    static create(amount: number, currency?: string): Money;
    static zero(currency?: string): Money;
    get amount(): number;
    get currency(): string;
    add(other: Money): Money;
    subtract(other: Money): Money;
    subtractAllowNegative(other: Money): Money;
    isGreaterThan(other: Money): boolean;
    isLessThan(other: Money): boolean;
    equals(other: Money): boolean;
    isZero(): boolean;
    percentage(percent: number): Money;
    private assertSameCurrency;
    toString(): string;
}
//# sourceMappingURL=money.vo.d.ts.map