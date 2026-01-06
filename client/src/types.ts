export const AssetClass = {
    Equities: 'Equities',
    Bonds: 'Bonds',
    Cash: 'Cash',
    Alternatives: 'Alternatives',
} as const;
export type AssetClass = typeof AssetClass[keyof typeof AssetClass];

export const RiskProfile = {
    Conservative: 'Conservative',
    Balanced: 'Balanced',
    Aggressive: 'Aggressive',
} as const;
export type RiskProfile = typeof RiskProfile[keyof typeof RiskProfile];

export const DriftStatus = {
    Ok: 'Ok',
    Warning: 'Warning',
    Actionable: 'Actionable',
} as const;
export type DriftStatus = typeof DriftStatus[keyof typeof DriftStatus];

export interface AssetHolding {
    assetClass: AssetClass;
    value: number; // Current value in USD
    costBasis: number; // Original purchase price for tax calc
}

export interface TargetAllocation {
    assetClass: AssetClass;
    percentage: number; // 0-100
}

export interface Portfolio {
    id: string;
    totalValue: number;
    holdings: AssetHolding[];
    targets: TargetAllocation[];
}

export interface Client {
    id: string;
    name: string;
    riskProfile: RiskProfile;
    portfolio: Portfolio;
}

export interface DriftRecord {
    assetClass: AssetClass;
    currentValue: number;
    currentWeight: number; // 0-100
    targetWeight: number; // 0-100
    drift: number; // percentage points
    status: DriftStatus;
}

export interface RebalanceSuggestion {
    assetClass: AssetClass;
    action: 'Buy' | 'Sell' | 'Hold';
    amount: number; // USD to buy/sell
    newWeight: number; // Expected weight after action
    taxImpact: number; // Estimated tax liability
}

export interface SimulationResult {
    driftAnalysis: DriftRecord[];
    suggestions: RebalanceSuggestion[];
    totalValue: number;
    riskAnalysis: string; // Text-based risk explanation
}
