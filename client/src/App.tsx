import { useState } from 'react';
import { ClientList } from './components/ClientList';
import { PortfolioAnalysis } from './components/PortfolioAnalysis';
import { Button } from './components/ui/button';
import './App.css';
function App() {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">Wealth Advisor</h1>
          {selectedClientId && (
            <Button variant="ghost" onClick={() => setSelectedClientId(null)}>
              ← Back to Clients
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!selectedClientId ? (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Client Portfolios</h2>
            <p className="text-muted-foreground">Select a client to view portfolio drift and rebalancing recommendations.</p>
            <ClientList onSelectClient={setSelectedClientId} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold tracking-tight">Portfolio Analysis</h2>
            </div>
            <PortfolioAnalysis clientId={selectedClientId} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
