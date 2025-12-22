import { CorporateCustomer, FinancialIndicator, TransactionPattern } from '../types';

export interface CSVCustomerData {
  'Company Name': string;
  'Industry': string;
  'Company Size': string;
  'Total Exposure ($)': string;
  'Relationship Start Date': string;
  'Risk Rating'?: string;
  'Days Cash on Hand'?: string;
  'Quick Ratio'?: string;
  'AR Aging > 60 Days (%)'?: string;
  'Customer Concentration (%)'?: string;
  'Payment Delay (days)'?: string;
  'Monthly Burn Rate (%)'?: string;
  'Cash Runway (days)'?: string;
  'Revenue (USD)'?: string;
  'Net Income (USD)'?: string;
  'Current Assets (USD)'?: string;
  'Current Liabilities (USD)'?: string;
  'Accounts Receivable (USD)'?: string;
  'Accounts Payable (USD)'?: string;
}

export interface CSVTransactionData {
  'Customer ID': string;
  'Transaction Date': string;
  'Type': string;
  'Category': string;
  'Amount (USD)': string;
  'Counterparty': string;
  'Expected Date': string;
  'Status': string;
}

export class CSVParserService {
  
  static parseCustomerCSV(csvText: string): CorporateCustomer[] {
    const lines = csvText.split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.trim());
    const customers: CorporateCustomer[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      const customerData: Record<string, string> = {};
      
      headers.forEach((header, index) => {
        customerData[header] = values[index] || '';
      });
      
      const customer = this.convertToCorporateCustomer(customerData as any);
      if (customer) {
        customers.push(customer);
      }
    }
    
    return customers;
  }
  
  static parseTransactionCSV(csvText: string): TransactionPattern[] {
    const lines = csvText.split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.trim());
    const transactions: TransactionPattern[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      const transactionData: Record<string, string> = {};
      
      headers.forEach((header, index) => {
        transactionData[header] = values[index] || '';
      });
      
      const transaction = this.convertToTransactionPattern(transactionData as any);
      if (transaction) {
        transactions.push(transaction);
      }
    }
    
    return transactions;
  }
  
  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }
  
  private static convertToCorporateCustomer(data: CSVCustomerData): CorporateCustomer | null {
    try {
      if (!data['Company Name'] || !data['Industry'] || !data['Company Size']) {
        return null;
      }
      
      const totalExposure = this.parseCurrency(data['Total Exposure ($)']);
      const revenue = this.parseCurrency(data['Revenue (USD)'] || '0');
      const netIncome = this.parseCurrency(data['Net Income (USD)'] || '0');
      
      // Calculate risk rating based on financial metrics
      const riskRating = this.calculateRiskRating(data);
      
      // Generate ID from company name
      const id = `cust-${data['Company Name'].toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
      
return {
  id,
  name: data['Company Name'],
  industry: data['Industry'],
  size: data['Company Size'],
  relationshipStartDate: data['Relationship Start Date'] || new Date().toISOString().split('T')[0],
  totalExposure,
  riskRating,
  predictedLiquidityStatus: 'Healthy',
  stressProbability: 20,
  daysToPotentialStress: 90,
  lastAssessmentDate: new Date().toISOString(),
  keyRiskFactors: [],
  ragScore: 0,
  ragConfidence: 0,
  ragInsights: []
};
    } catch (error) {
      console.error('Error converting CSV data to customer:', error, data);
      return null;
    }
  }
  
  private static convertToTransactionPattern(data: CSVTransactionData): TransactionPattern | null {
    try {
      if (!data['Customer ID'] || !data['Transaction Date'] || !data['Amount (USD)']) {
        return null;
      }
      
      const amount = this.parseCurrency(data['Amount (USD)']);
      const date = new Date(data['Transaction Date']);
      const expectedDate = new Date(data['Expected Date'] || data['Transaction Date']);
      const isDelayed = date > expectedDate;
      const delayDays = isDelayed ? Math.floor((date.getTime() - expectedDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      
      return {
        id: `tx-${data['Customer ID']}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        customerId: data['Customer ID'],
        type: data['Type'] === 'Outflow' ? 'Outflow' : 'Inflow',
        category: this.mapTransactionCategory(data['Category']),
        amount,
        date: date.toISOString(),
        expectedDate: expectedDate.toISOString(),
        isDelayed,
        delayDays,
        counterparty: data['Counterparty'] || 'Unknown',
        isRecurring: data['Category']?.toLowerCase().includes('recurring') || false
      };
    } catch (error) {
      console.error('Error converting CSV data to transaction:', error, data);
      return null;
    }
  }
  
  private static parseCurrency(value: string): number {
    if (!value) return 0;
    
    // Remove currency symbols, commas, and spaces
    const clean = value.replace(/[$,]/g, '').trim();
    
    // Handle scientific notation and other formats
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : Math.abs(num);
  }
  
  private static mapTransactionCategory(category: string): TransactionPattern['category'] {
    const categories: TransactionPattern['category'][] = [
      'Receivables', 'Payroll', 'Loan Payments', 'Supplier Payments', 'Tax Payments', 'Other'
    ];
    
    const lowerCategory = category.toLowerCase();
    
    if (lowerCategory.includes('receivable') || lowerCategory.includes('invoice') || lowerCategory.includes('payment received')) {
      return 'Receivables';
    } else if (lowerCategory.includes('payroll') || lowerCategory.includes('salary') || lowerCategory.includes('wage')) {
      return 'Payroll';
    } else if (lowerCategory.includes('loan') || lowerCategory.includes('interest') || lowerCategory.includes('debt')) {
      return 'Loan Payments';
    } else if (lowerCategory.includes('supplier') || lowerCategory.includes('vendor') || lowerCategory.includes('purchase')) {
      return 'Supplier Payments';
    } else if (lowerCategory.includes('tax') || lowerCategory.includes('vat') || lowerCategory.includes('gst')) {
      return 'Tax Payments';
    } else {
      return 'Other';
    }
  }
  
  private static calculateRiskRating(data: CSVCustomerData): CorporateCustomer['riskRating'] {
    // Simple risk rating calculation based on financial metrics
    const metrics: number[] = [];
    
    // Quick Ratio calculation
    const currentAssets = this.parseCurrency(data['Current Assets (USD)'] || '0');
    const currentLiabilities = this.parseCurrency(data['Current Liabilities (USD)'] || '0');
    const quickRatio = currentLiabilities > 0 ? currentAssets / currentLiabilities : 1.5;
    metrics.push(quickRatio < 1 ? 3 : quickRatio < 1.2 ? 2 : quickRatio < 1.5 ? 1 : 0);
    
    // AR Aging
    const arAging = parseFloat(data['AR Aging > 60 Days (%)'] || '0') || 0;
    metrics.push(arAging > 30 ? 3 : arAging > 20 ? 2 : arAging > 10 ? 1 : 0);
    
    // Customer Concentration
    const concentration = parseFloat(data['Customer Concentration (%)'] || '0') || 0;
    metrics.push(concentration > 60 ? 3 : concentration > 40 ? 2 : concentration > 20 ? 1 : 0);
    
    // Burn Rate
    const burnRate = parseFloat(data['Monthly Burn Rate (%)'] || '0') || 0;
    metrics.push(burnRate > 25 ? 3 : burnRate > 15 ? 2 : burnRate > 5 ? 1 : 0);
    
    // Cash Runway
    const cashRunway = parseFloat(data['Cash Runway (days)'] || '90') || 90;
    metrics.push(cashRunway < 30 ? 3 : cashRunway < 60 ? 2 : cashRunway < 90 ? 1 : 0);
    
    // Average risk score
    const avgRisk = metrics.reduce((sum, score) => sum + score, 0) / metrics.length;
    
    if (avgRisk >= 2.5) return 'Critical';
    if (avgRisk >= 1.8) return 'High';
    if (avgRisk >= 1.2) return 'Medium';
    return 'Low';
  }
  
  static generateFinancialIndicators(customer: CorporateCustomer, csvData?: CSVCustomerData): FinancialIndicator[] {
    // Generate financial indicators from CSV data or use defaults
    const indicators: FinancialIndicator[] = [];
    
    // Days Cash on Hand
    indicators.push({
      id: `${customer.id}-cf-1`,
      code: 'CF-1',
      name: 'Days Cash on Hand',
      description: 'Number of days company can operate with current cash balance',
      currentValue: parseFloat(csvData?.['Days Cash on Hand'] || '45') || 45,
      previousValue: parseFloat(csvData?.['Days Cash on Hand'] || '45') || 45,
      trend: 'Stable',
      severity: 'Low',
      threshold: 30,
      weight: 0.15,
      unit: 'days'
    });
    
    // Quick Ratio
    const quickRatioValue = parseFloat(csvData?.['Quick Ratio'] || '1.2') || 1.2;
    indicators.push({
      id: `${customer.id}-cf-2`,
      code: 'CF-2',
      name: 'Quick Ratio',
      description: 'Ability to meet short-term obligations with most liquid assets',
      currentValue: quickRatioValue,
      previousValue: quickRatioValue,
      trend: quickRatioValue < 1 ? 'Deteriorating' : 'Stable',
      severity: quickRatioValue < 1 ? 'High' : quickRatioValue < 1.2 ? 'Medium' : 'Low',
      threshold: 1.0,
      weight: 0.10,
      unit: 'ratio'
    });
    
    // AR Aging > 60 Days
    const arAgingValue = parseFloat(csvData?.['AR Aging > 60 Days (%)'] || '15') || 15;
    indicators.push({
      id: `${customer.id}-cf-3`,
      code: 'CF-3',
      name: 'AR Aging > 60 Days',
      description: 'Percentage of receivables overdue by more than 60 days',
      currentValue: arAgingValue,
      previousValue: arAgingValue * 0.9,
      trend: arAgingValue > 20 ? 'Deteriorating' : 'Stable',
      severity: arAgingValue > 30 ? 'High' : arAgingValue > 20 ? 'Medium' : 'Low',
      threshold: 20,
      weight: 0.14,
      unit: '%'
    });
    
    // Customer Concentration
    const concentrationValue = parseFloat(csvData?.['Customer Concentration (%)'] || '35') || 35;
    indicators.push({
      id: `${customer.id}-cf-4`,
      code: 'CF-4',
      name: 'Top 3 Customer Concentration',
      description: 'Percentage of revenue from top 3 customers',
      currentValue: concentrationValue,
      previousValue: concentrationValue * 0.95,
      trend: concentrationValue > 40 ? 'Deteriorating' : 'Stable',
      severity: concentrationValue > 50 ? 'High' : concentrationValue > 40 ? 'Medium' : 'Low',
      threshold: 40,
      weight: 0.11,
      unit: '%'
    });
    
    // Payment Delay
    const paymentDelayValue = parseFloat(csvData?.['Payment Delay (days)'] || '10') || 10;
    indicators.push({
      id: `${customer.id}-cf-5`,
      code: 'CF-5',
      name: 'Payment Delay Index',
      description: 'Average days delay in supplier payments',
      currentValue: paymentDelayValue,
      previousValue: paymentDelayValue * 0.8,
      trend: paymentDelayValue > 15 ? 'Deteriorating' : 'Stable',
      severity: paymentDelayValue > 20 ? 'High' : paymentDelayValue > 15 ? 'Medium' : 'Low',
      threshold: 7,
      weight: 0.09,
      unit: 'days'
    });
    
    // Burn Rate
    const burnRateValue = parseFloat(csvData?.['Monthly Burn Rate (%)'] || '12') || 12;
    indicators.push({
      id: `${customer.id}-cf-6`,
      code: 'CF-6',
      name: 'Burn Rate',
      description: 'Monthly cash burn as percentage of cash reserves',
      currentValue: burnRateValue,
      previousValue: burnRateValue * 0.85,
      trend: burnRateValue > 15 ? 'Deteriorating' : 'Stable',
      severity: burnRateValue > 20 ? 'High' : burnRateValue > 15 ? 'Medium' : 'Low',
      threshold: -0.1,
      weight: 0.16,
      unit: '%/month'
    });
    
    // Cash Conversion Cycle
    indicators.push({
      id: `${customer.id}-cf-7`,
      code: 'CF-7',
      name: 'Cash Conversion Cycle',
      description: 'Days required to convert resources into cash',
      currentValue: 60,
      previousValue: 55,
      trend: 'Stable',
      severity: 'Low',
      threshold: 45,
      weight: 0.12,
      unit: 'days'
    });
    
    // Operating Cash Flow
    const netIncome = this.parseCurrency(csvData?.['Net Income (USD)'] || '0');
    indicators.push({
      id: `${customer.id}-cf-8`,
      code: 'CF-8',
      name: 'Operating Cash Flow',
      description: 'Cash generated from core operations',
      currentValue: netIncome * 1.2, // Estimate
      previousValue: netIncome * 1.1,
      trend: netIncome > 0 ? 'Improving' : 'Deteriorating',
      severity: netIncome < 0 ? 'High' : netIncome < 100000 ? 'Medium' : 'Low',
      threshold: 0,
      weight: 0.13,
      unit: 'currency'
    });
    
    return indicators;
  }
}