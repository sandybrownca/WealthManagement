import { Injectable } from '@nestjs/common';
import { AssetClass, Client, DriftRecord, DriftStatus, Portfolio, RebalanceSuggestion, RiskProfile, SimulationResult } from './types';

@Injectable()
export class AppService {
  private clients: Client[] = [];

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Balanced Profile Target: 50% Equities, 40% Bonds, 10% Cash
    this.clients.push({
      id: 'c1',
      name: 'Alice Johnson',
      riskProfile: RiskProfile.Balanced,
      portfolio: {
        id: 'p1',
        totalValue: 1000000,
        holdings: [
          { assetClass: AssetClass.Equities, value: 550000, costBasis: 450000 }, // 55% (Drift +5%)
          { assetClass: AssetClass.Bonds, value: 350000, costBasis: 340000 },    // 35% (Drift -5%)
          { assetClass: AssetClass.Cash, value: 100000, costBasis: 100000 },     // 10% (Ok)
        ],
        targets: [
          { assetClass: AssetClass.Equities, percentage: 50 },
          { assetClass: AssetClass.Bonds, percentage: 40 },
          { assetClass: AssetClass.Cash, percentage: 10 },
          { assetClass: AssetClass.Alternatives, percentage: 0 },
        ]
      }
    });

    // Aggressive Profile Target: 80% Equities, 15% Bonds, 5% Cash
    this.clients.push({
      id: 'c2',
      name: 'Bob Smith',
      riskProfile: RiskProfile.Aggressive,
      portfolio: {
        id: 'p2',
        totalValue: 500000,
        holdings: [
          { assetClass: AssetClass.Equities, value: 380000, costBasis: 300000 }, // 76% (Drift -4%)
          { assetClass: AssetClass.Bonds, value: 100000, costBasis: 95000 },    // 20% (Drift +5%)
          { assetClass: AssetClass.Cash, value: 20000, costBasis: 20000 },      // 4% (Ok)
        ],
        targets: [
          { assetClass: AssetClass.Equities, percentage: 80 },
          { assetClass: AssetClass.Bonds, percentage: 15 },
          { assetClass: AssetClass.Cash, percentage: 5 },
          { assetClass: AssetClass.Alternatives, percentage: 0 },
        ]
      }
    });
  }

  getClients(): Client[] {
    return this.clients;
  }

  getClient(id: string): Client | undefined {
    return this.clients.find(c => c.id === id);
  }

  analyzePortfolio(clientId: string, tolerance: number = 2, rebalancePercentage: number = 100, taxRate: number = 0): SimulationResult | null {
    const client = this.getClient(clientId);
    if (!client) return null;

    const portfolio = client.portfolio;
    // Recalculate total value just in case
    const currentTotal = portfolio.holdings.reduce((sum, h) => sum + h.value, 0);

    const driftAnalysis: DriftRecord[] = portfolio.targets.map(target => {
      const holding = portfolio.holdings.find(h => h.assetClass === target.assetClass);
      const currentValue = holding ? holding.value : 0;
      const currentWeight = (currentValue / currentTotal) * 100;
      const drift = currentWeight - target.percentage; // e.g., 55 - 50 = +5%

      let status = DriftStatus.Ok;
      if (Math.abs(drift) > tolerance) {
        status = Math.abs(drift) > tolerance * 2 ? DriftStatus.Actionable : DriftStatus.Warning;
      }

      return {
        assetClass: target.assetClass,
        currentValue,
        currentWeight,
        targetWeight: target.percentage,
        drift,
        status
      };
    });

    // Generate Suggestions (Partial rebalancing support)
    const suggestions: RebalanceSuggestion[] = driftAnalysis.map(d => {
      const targetValueExact = (d.targetWeight / 100) * currentTotal;
      const diffExact = targetValueExact - d.currentValue;

      // Apply rebalance percentage (intensity)
      const amountToTrade = diffExact * (rebalancePercentage / 100);

      let action: 'Buy' | 'Sell' | 'Hold' = 'Hold';
      if (amountToTrade > 1) action = 'Buy';
      else if (amountToTrade < -1) action = 'Sell';

      const tradeAmountAbs = Math.abs(amountToTrade);
      const newWeight = ((d.currentValue + amountToTrade) / currentTotal) * 100;

      // Tax Logic
      let taxImpact = 0;
      if (action === 'Sell' && taxRate > 0) {
        const holding = portfolio.holdings.find(h => h.assetClass === d.assetClass);
        if (holding && holding.value > 0) {
          // Pro-rated cost basis: CostBasis * (SoldAmount / CurrentValue)
          // Gain = SoldAmount - ProRatedCostBasis
          const ratioSold = tradeAmountAbs / holding.value;
          const costBasisSold = holding.costBasis * ratioSold;
          const gain = tradeAmountAbs - costBasisSold;
          if (gain > 0) {
            taxImpact = gain * (taxRate / 100);
          }
        }
      }

      return {
        assetClass: d.assetClass,
        action,
        amount: tradeAmountAbs,
        newWeight,
        taxImpact: Math.round(taxImpact)
      };
    });

    // Generate Risk Analysis Text
    const maxDrift = Math.max(...driftAnalysis.map(d => Math.abs(d.drift)));
    const actionableItems = driftAnalysis.filter(d => d.status === DriftStatus.Actionable);

    let riskAnalysis = "Portfolio is well-balanced.";
    if (actionableItems.length > 0) {
      riskAnalysis = `Action Required: Significant drift detected in ${actionableItems.map(d => d.assetClass).join(', ')}. This deviation exposes the portfolio to unintended risk levels.`;
    } else if (maxDrift > tolerance) {
      riskAnalysis = "Warning: Portfolio is drifting from target allocation. Monitor closely as market movements may push it beyond valid ranges.";
    }

    return {
      driftAnalysis,
      suggestions,
      totalValue: currentTotal,
      riskAnalysis
    };
  }
}
