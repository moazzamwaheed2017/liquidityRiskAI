import { TransactionPattern } from '../types';

export interface TransactionAnalysis {
  avgPaymentDelay: number;
  customerConcentration: number;
  supplierConcentration: number;
  seasonalVariation: number;
  burnRate: number;
  cashRunway: number; // days
  paymentPatternHealth: 'Healthy' | 'Warning' | 'Critical';
  topRiskPatterns: string[];
}

export class TransactionPatternAnalyzer {
  
  // Calculate average payment delay in days
  static calculateAvgPaymentDelay(transactions: TransactionPattern[]): number {
    const delayedTransactions = transactions.filter(t => t.isDelayed);
    if (delayedTransactions.length === 0) return 0;
    
    return delayedTransactions.reduce((sum, t) => sum + t.delayDays, 0) / delayedTransactions.length;
  }
  
  // Calculate customer concentration (percentage of revenue from top 3 customers)
  static calculateCustomerConcentration(transactions: TransactionPattern[]): number {
    const inflowTransactions = transactions.filter(t => t.type === 'Inflow' && t.category === 'Receivables');
    
    const customerTotals: Record<string, number> = {};
    inflowTransactions.forEach(t => {
      customerTotals[t.counterparty] = (customerTotals[t.counterparty] || 0) + t.amount;
    });
    
    const sortedCustomers = Object.entries(customerTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);
    
    const totalInflow = inflowTransactions.reduce((sum, t) => sum + t.amount, 0);
    if (totalInflow === 0) return 0;
    
    const top3Total = sortedCustomers.reduce((sum, [, amount]) => sum + amount, 0);
    return (top3Total / totalInflow) * 100;
  }
  
  // Calculate supplier concentration (percentage of payments to top 3 suppliers)
  static calculateSupplierConcentration(transactions: TransactionPattern[]): number {
    const outflowTransactions = transactions.filter(t => 
      t.type === 'Outflow' && 
      ['Supplier Payments', 'Loan Payments', 'Tax Payments'].includes(t.category)
    );
    
    const supplierTotals: Record<string, number> = {};
    outflowTransactions.forEach(t => {
      supplierTotals[t.counterparty] = (supplierTotals[t.counterparty] || 0) + t.amount;
    });
    
    const sortedSuppliers = Object.entries(supplierTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);
    
    const totalOutflow = outflowTransactions.reduce((sum, t) => sum + t.amount, 0);
    if (totalOutflow === 0) return 0;
    
    const top3Total = sortedSuppliers.reduce((sum, [, amount]) => sum + amount, 0);
    return (top3Total / totalOutflow) * 100;
  }
  
  // Calculate seasonal variation (coefficient of variation by month)
  static calculateSeasonalVariation(transactions: TransactionPattern[]): number {
    const monthlyTotals: Record<number, number> = {};
    
    transactions.forEach(t => {
      const date = new Date(t.date);
      const month = date.getMonth();
      monthlyTotals[month] = (monthlyTotals[month] || 0) + t.amount;
    });
    
    const values = Object.values(monthlyTotals);
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    return mean === 0 ? 0 : (stdDev / mean) * 100;
  }
  
  // Calculate burn rate (monthly net cash burn)
  static calculateBurnRate(transactions: TransactionPattern[]): number {
    const monthlyTransactions: Record<string, { inflow: number, outflow: number }> = {};
    
    transactions.forEach(t => {
      const date = new Date(t.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
      
      if (!monthlyTransactions[monthKey]) {
        monthlyTransactions[monthKey] = { inflow: 0, outflow: 0 };
      }
      
      if (t.type === 'Inflow') {
        monthlyTransactions[monthKey].inflow += t.amount;
      } else {
        monthlyTransactions[monthKey].outflow += t.amount;
      }
    });
    
    const monthlyNetCash = Object.values(monthlyTransactions)
      .map(m => m.inflow - m.outflow)
      .filter(net => net < 0); // Only negative months
    
    if (monthlyNetCash.length === 0) return 0;
    
    const avgBurn = monthlyNetCash.reduce((sum, net) => sum + Math.abs(net), 0) / monthlyNetCash.length;
    return avgBurn;
  }
  
  // Calculate cash runway (days until cash runs out based on current balance and burn rate)
  static calculateCashRunway(
    transactions: TransactionPattern[],
    currentBalance: number
  ): number {
    const burnRate = this.calculateBurnRate(transactions);
    if (burnRate <= 0 || currentBalance <= 0) return Infinity;
    
    // Convert monthly burn rate to daily
    const dailyBurn = burnRate / 30;
    return Math.floor(currentBalance / dailyBurn);
  }
  
  // Analyze overall payment pattern health
  static analyzePaymentPatterns(
    transactions: TransactionPattern[],
    currentBalance: number
  ): TransactionAnalysis {
    const avgPaymentDelay = this.calculateAvgPaymentDelay(transactions);
    const customerConcentration = this.calculateCustomerConcentration(transactions);
    const supplierConcentration = this.calculateSupplierConcentration(transactions);
    const seasonalVariation = this.calculateSeasonalVariation(transactions);
    const burnRate = this.calculateBurnRate(transactions);
    const cashRunway = this.calculateCashRunway(transactions, currentBalance);
    
    // Determine health status
    let riskScore = 0;
    const riskPatterns: string[] = [];
    
    if (avgPaymentDelay > 30) {
      riskScore += 30;
      riskPatterns.push(`High payment delays (${avgPaymentDelay.toFixed(1)} days average)`);
    }
    
    if (customerConcentration > 50) {
      riskScore += 25;
      riskPatterns.push(`High customer concentration (${customerConcentration.toFixed(1)}% from top 3 customers)`);
    }
    
    if (supplierConcentration > 60) {
      riskScore += 20;
      riskPatterns.push(`High supplier concentration (${supplierConcentration.toFixed(1)}% to top 3 suppliers)`);
    }
    
    if (cashRunway < 90) {
      riskScore += 25;
      riskPatterns.push(`Low cash runway (${cashRunway} days)`);
    }
    
    let paymentPatternHealth: 'Healthy' | 'Warning' | 'Critical' = 'Healthy';
    if (riskScore >= 50) {
      paymentPatternHealth = 'Critical';
    } else if (riskScore >= 25) {
      paymentPatternHealth = 'Warning';
    }
    
    return {
      avgPaymentDelay,
      customerConcentration,
      supplierConcentration,
      seasonalVariation,
      burnRate,
      cashRunway,
      paymentPatternHealth,
      topRiskPatterns: riskPatterns.slice(0, 3)
    };
  }
  
  // Detect early warning signs
  static detectEarlyWarningSigns(
    transactions: TransactionPattern[],
    historicalTransactions: TransactionPattern[]
  ): string[] {
    const warnings: string[] = [];
    
    // Compare current vs historical patterns
    const currentAnalysis = this.analyzePaymentPatterns(transactions, 0);
    const historicalAnalysis = this.analyzePaymentPatterns(historicalTransactions, 0);
    
    // Check for deteriorating trends
    if (currentAnalysis.avgPaymentDelay > historicalAnalysis.avgPaymentDelay * 1.5) {
      warnings.push(`Payment delays increased by ${((currentAnalysis.avgPaymentDelay / historicalAnalysis.avgPaymentDelay - 1) * 100).toFixed(0)}%`);
    }
    
    if (currentAnalysis.customerConcentration > historicalAnalysis.customerConcentration + 10) {
      warnings.push(`Customer concentration increased by ${(currentAnalysis.customerConcentration - historicalAnalysis.customerConcentration).toFixed(1)}%`);
    }
    
    if (currentAnalysis.burnRate > historicalAnalysis.burnRate * 2) {
      warnings.push(`Burn rate increased significantly`);
    }
    
    // Detect unusual patterns
    const recentTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      const now = new Date();
      return (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24) < 30;
    });
    
    const largeOutflows = recentTransactions.filter(t => 
      t.type === 'Outflow' && t.amount > 50000
    ).length;
    
    if (largeOutflows > 3) {
      warnings.push(`Multiple large outflows detected in last 30 days`);
    }
    
    return warnings;
  }
}