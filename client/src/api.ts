import type { Client, SimulationResult } from './types';

const API_BASE_URL = 'http://localhost:3000/api';

export const api = {
    getClients: async (): Promise<Client[]> => {
        const response = await fetch(`${API_BASE_URL}/clients`);
        if (!response.ok) throw new Error('Failed to fetch clients');
        return response.json();
    },

    getClient: async (id: string): Promise<Client> => {
        const response = await fetch(`${API_BASE_URL}/clients/${id}`);
        if (!response.ok) throw new Error('Failed to fetch client');
        return response.json();
    },

    analyzePortfolio: async (id: string, tolerance: number = 2, rebalancePercentage: number = 100, taxRate: number = 0): Promise<SimulationResult> => {
        const url = `${API_BASE_URL}/clients/${id}/analysis?tolerance=${tolerance}&rebalancePercentage=${rebalancePercentage}&taxRate=${taxRate}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to analyze portfolio');
        return response.json();
    }
};
