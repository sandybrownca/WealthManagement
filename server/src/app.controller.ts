import { Controller, Get, Param, Query } from '@nestjs/common';
import { AppService } from './app.service';
import { Client, SimulationResult } from './types';

@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get('clients')
  getClients(): Client[] {
    return this.appService.getClients();
  }

  @Get('clients/:id')
  getClient(@Param('id') id: string): Client | undefined {
    return this.appService.getClient(id);
  }

  @Get('clients/:id/analysis')
  analyzePortfolio(
    @Param('id') id: string,
    @Query('tolerance') tolerance?: string,
    @Query('rebalancePercentage') rebalancePercentage?: string,
    @Query('taxRate') taxRate?: string
  ): SimulationResult | null {
    const tol = tolerance ? parseFloat(tolerance) : 2;
    const rebal = rebalancePercentage ? parseFloat(rebalancePercentage) : 100;
    const tax = taxRate ? parseFloat(taxRate) : 0;
    return this.appService.analyzePortfolio(id, tol, rebal, tax);
  }
}
