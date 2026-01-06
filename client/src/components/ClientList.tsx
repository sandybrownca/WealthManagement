import { useEffect, useState } from 'react';
import type { Client } from '../types';
import { api } from '../api';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';

interface ClientListProps {
    onSelectClient: (clientId: string) => void;
    selectedClientId?: string;
}

export function ClientList({ onSelectClient, selectedClientId }: ClientListProps) {
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api.getClients()
            .then(setClients)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div>Loading clients...</div>;
    if (error) return <div className="text-destructive">Error: {error}</div>;

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {clients.map(client => (
                <Card
                    key={client.id}
                    className={`cursor-pointer transition-colors hover:bg-accent ${selectedClientId === client.id ? 'border-primary' : ''}`}
                    onClick={() => onSelectClient(client.id)}
                >
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {client.name}
                        </CardTitle>
                        <Badge variant={
                            client.riskProfile === 'Aggressive' ? 'destructive' :
                                client.riskProfile === 'Balanced' ? 'warning' : 'secondary'
                        }>
                            {client.riskProfile}
                        </Badge>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${client.portfolio.totalValue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            {client.portfolio.holdings.length} Positions
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
