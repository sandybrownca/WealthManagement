import { useEffect, useState } from 'react';
import { AssetClass, DriftStatus } from '../types';
import type { SimulationResult } from '../types';
import { api } from '../api';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface PortfolioAnalysisProps {
    clientId: string;
}

const COLORS: Record<string, string> = {
    [AssetClass.Equities]: '#0088FE',
    [AssetClass.Bonds]: '#00C49F',
    [AssetClass.Cash]: '#FFBB28',
    [AssetClass.Alternatives]: '#FF8042',
};

export function PortfolioAnalysis({ clientId }: PortfolioAnalysisProps) {
    const [analysis, setAnalysis] = useState<SimulationResult | null>(null);
    const [tolerance, setTolerance] = useState(2);
    const [rebalancePercentage, setRebalancePercentage] = useState(100);
    const [taxRate, setTaxRate] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        api.analyzePortfolio(clientId, tolerance, rebalancePercentage, taxRate)
            .then(setAnalysis)
            .finally(() => setLoading(false));
    }, [clientId, tolerance, rebalancePercentage, taxRate]);

    if (loading) return <div>Analyzing portfolio...</div>;
    if (!analysis) return null;

    const currentData = analysis.driftAnalysis.map(d => ({
        name: d.assetClass,
        value: d.currentValue
    }));

    const targetData = analysis.driftAnalysis.map(d => ({
        name: d.assetClass,
        value: (d.targetWeight / 100) * analysis.totalValue
    }));

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <label className="text-sm font-medium">Drift Tolerance: {tolerance}%</label>
                    <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.5"
                        value={tolerance}
                        onChange={(e) => setTolerance(parseFloat(e.target.value))}
                        className="w-full"
                    />
                </div>
                <div>
                    <label className="text-sm font-medium">Rebalance Intensity: {rebalancePercentage}%</label>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={rebalancePercentage}
                        onChange={(e) => setRebalancePercentage(parseInt(e.target.value))}
                        className="w-full"
                    />
                </div>
                <div>
                    <label className="text-sm font-medium">Cap Gains Tax Rate: {taxRate}%</label>
                    <input
                        type="range"
                        min="0"
                        max="40"
                        step="1"
                        value={taxRate}
                        onChange={(e) => setTaxRate(parseInt(e.target.value))}
                        className="w-full"
                    />
                </div>
            </div>

            {analysis.riskAnalysis && (
                <Card className="bg-muted/50">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Risk Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm leading-relaxed">{analysis.riskAnalysis}</p>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Current Allocation</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={currentData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {currentData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number | undefined) => value != null ? `$${value.toLocaleString()}` : ''} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Target Allocation</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={targetData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {targetData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number | undefined) => value != null ? `$${value.toLocaleString()}` : ''} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Drift Analysis & Rebalancing Suggestions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {analysis.driftAnalysis.map(item => {
                            const suggestion = analysis.suggestions.find(s => s.assetClass === item.assetClass);
                            return (
                                <div key={item.assetClass} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div>
                                        <div className="font-semibold">{item.assetClass}</div>
                                        <div className="text-sm text-muted-foreground">
                                            Current: {item.currentWeight.toFixed(1)}% | Target: {item.targetWeight.toFixed(1)}%
                                        </div>
                                        <div className="text-sm">
                                            Drift: <span className={item.drift > 0 ? 'text-green-600' : 'text-red-600'}>
                                                {item.drift > 0 ? '+' : ''}{item.drift.toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <Badge variant={
                                            item.status === DriftStatus.Actionable ? 'destructive' :
                                                item.status === DriftStatus.Warning ? 'warning' : 'success'
                                        }>
                                            {item.status}
                                        </Badge>
                                        {suggestion && suggestion.action !== 'Hold' && (
                                            <div className="flex flex-col items-end">
                                                <div className="flex items-center gap-2 text-sm font-medium">
                                                    <span className={suggestion.action === 'Buy' ? 'text-green-600' : 'text-red-600'}>
                                                        {suggestion.action}
                                                    </span>
                                                    <span>${suggestion.amount.toLocaleString()}</span>
                                                </div>
                                                {suggestion.taxImpact > 0 && (
                                                    <div className="text-xs text-muted-foreground">
                                                        Est. Tax: <span className="text-red-600">${suggestion.taxImpact.toLocaleString()}</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
