import { CorporateCustomer, FinancialIndicator, TransactionPattern } from '../types';
import { CSVParserService, CSVCustomerData, CSVTransactionData } from './csvParserService';
import { enhancedRagService } from './enhancedRagService';

export class DataManagerService {
  
  static async loadCustomersFromStorage(): Promise<CorporateCustomer[]> {
    const savedCustomers = localStorage.getItem('cashflow_customers');
    const csvData = localStorage.getItem('cashflow_csv_data');
    
    if (savedCustomers) {
      return JSON.parse(savedCustomers);
    }
    
    // If no saved customers, try to load from CSV
    if (csvData) {
      return CSVParserService.parseCustomerCSV(csvData);
    }
    
    return [];
  }
  
  static async loadTransactionsForCustomer(customerId: string): Promise<TransactionPattern[]> {
    const csvData = localStorage.getItem('cashflow_transaction_csv');
    
    if (csvData) {
      const allTransactions = CSVParserService.parseTransactionCSV(csvData);
      return allTransactions.filter(t => t.customerId === customerId);
    }
    
    // If no CSV data, generate mock transactions based on customer profile
    return this.generateMockTransactions(customerId);
  }
  
  static async loadFinancialIndicators(customer: CorporateCustomer): Promise<FinancialIndicator[]> {
    const csvData = localStorage.getItem('cashflow_csv_data');
    
    if (csvData) {
      // Parse CSV to get customer-specific data
      const lines = csvData.split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      
      for (let i = 1; i < lines.length; i++) {
        const values = CSVParserService['parseCSVLine'](lines[i]); // Access private method
        const customerData: Record<string, string> = {};
        
        headers.forEach((header, index) => {
          customerData[header] = values[index] || '';
        });
        
        if (customerData['Company Name'] === customer.name) {
          return CSVParserService.generateFinancialIndicators(customer, customerData as unknown as CSVCustomerData);
        }
      }
    }
    
    // Fallback to generated indicators
    return CSVParserService.generateFinancialIndicators(customer);
  }
  
  private static generateMockTransactions(customerId: string): TransactionPattern[] {
    const transactions: TransactionPattern[] = [];
    const categories: TransactionPattern['category'][] = ['Receivables', 'Payroll', 'Loan Payments', 'Supplier Payments', 'Tax Payments', 'Other'];
    const counterparties = ['Customer-A', 'Customer-B', 'Customer-C', 'Supplier-X', 'Supplier-Y', 'Supplier-Z', 'Bank Interest', 'Tax Authority'];
    
    const now = new Date();
    
    for (let i = 0; i < 50; i++) { // Generate 50 transactions for analysis
      const date = new Date(now);
      date.setDate(date.getDate() - Math.floor(Math.random() * 180)); // Last 6 months
      
      const isInflow = Math.random() > 0.55;
      const isDelayed = Math.random() > 0.3 && isInflow; // 30% of inflows delayed
      const delayDays = isDelayed ? Math.floor(Math.random() * 45) + 1 : 0;
      
      // Generate realistic amounts based on transaction type
      let amount = 0;
      if (isInflow) {
        amount = Math.floor(Math.random() * 100000) + 5000; // $5K - $100K
      } else {
        amount = Math.floor(Math.random() * 50000) + 1000; // $1K - $50K
      }
      
      transactions.push({
        id: `tx-${customerId}-${i}`,
        customerId,
        type: isInflow ? 'Inflow' : 'Outflow',
        category: categories[Math.floor(Math.random() * categories.length)],
        amount,
        date: date.toISOString(),
        expectedDate: isDelayed ? new Date(date.getTime() - delayDays * 24 * 60 * 60 * 1000).toISOString() : date.toISOString(),
        isDelayed,
        delayDays,
        counterparty: counterparties[Math.floor(Math.random() * counterparties.length)],
        isRecurring: Math.random() > 0.6
      });
    }
    
    return transactions;
  }
  
  static async performRAGRiskAssessment(customer: CorporateCustomer): Promise<{
    ragScore: number;
    ragConfidence: number;
    riskFactors: any[];
    insights: string[];
    prediction: string;
    stressProbability: number;
    daysToPotentialStress: number;
  }> {
    try {
      // Load data for this customer
      const indicators = await this.loadFinancialIndicators(customer);
      const transactions = await this.loadTransactionsForCustomer(customer.id);
      
      // Use enhanced RAG service for risk assessment
      const ragAssessment = await enhancedRagService.generateRAGRiskScore(
        customer,
        indicators,
        transactions
      );
      
      // Convert to prediction
      const prediction = this.mapScoreToPrediction(ragAssessment.score);
      const stressProbability = 100 - ragAssessment.score; // Inverse of score
      const daysToPotentialStress = this.calculateDaysToStress(ragAssessment.score);
      
      return {
        ragScore: ragAssessment.score,
        ragConfidence: ragAssessment.confidence,
        riskFactors: ragAssessment.contributingFactors,
        insights: ragAssessment.ragInsights,
        prediction,
        stressProbability,
        daysToPotentialStress
      };
      
    } catch (error) {
      console.error('RAG risk assessment failed:', error);
      
      // Fallback assessment
      return {
        ragScore: 50,
        ragConfidence: 70,
        riskFactors: [],
        insights: ['Using fallback risk assessment'],
        prediction: 'Watch',
        stressProbability: 50,
        daysToPotentialStress: 60
      };
    }
  }
  
  private static mapScoreToPrediction(score: number): string {
    if (score <= 30) return 'Critical';
    if (score <= 50) return 'Stress';
    if (score <= 70) return 'Watch';
    return 'Healthy';
  }
  
  private static calculateDaysToStress(score: number): number {
    if (score <= 30) return 15; // Critical: 15 days
    if (score <= 50) return 30; // Stress: 30 days
    if (score <= 70) return 60; // Watch: 60 days
    return 90; // Healthy: 90 days
  }
  
  static async batchProcessRiskAssessments(customers: CorporateCustomer[]): Promise<CorporateCustomer[]> {
    const updatedCustomers: CorporateCustomer[] = [];
    
    for (const customer of customers) {
      try {
        const assessment = await this.performRAGRiskAssessment(customer);
        
        const updatedCustomer: CorporateCustomer = {
          ...customer,
          predictedLiquidityStatus: assessment.prediction as any,
          stressProbability: assessment.stressProbability,
          daysToPotentialStress: assessment.daysToPotentialStress,
          ragScore: assessment.ragScore,
          ragConfidence: assessment.ragConfidence,
          ragInsights: assessment.insights,
          keyRiskFactors: assessment.riskFactors.map((factor, idx) => ({
            id: `${customer.id}-rf-${idx}`,
            indicatorId: factor.factor,
            description: factor.evidence,
            impact: factor.impact,
            confidence: factor.confidence || assessment.ragConfidence,
            suggestedAction: factor.recommendation,
            status: 'Active',
            detectedDate: new Date().toISOString(),
            citation: 'RAG Analysis'
          })),
          lastAssessmentDate: new Date().toISOString()
        };
        
        updatedCustomers.push(updatedCustomer);
        
        // Store individual assessment
        localStorage.setItem(`customer_${customer.id}_assessment`, JSON.stringify({
          assessment,
          timestamp: new Date().toISOString()
        }));
        
      } catch (error) {
        console.error(`Assessment failed for ${customer.name}:`, error);
        updatedCustomers.push(customer); // Keep original customer data
      }
    }
    
    return updatedCustomers;
  }
  
  static async exportRiskAssessmentReport(customers: CorporateCustomer[]): Promise<string> {
    let report = `CashFlowAI Risk Assessment Report\n`;
    report += `Generated: ${new Date().toLocaleDateString()}\n`;
    report += `Total Customers: ${customers.length}\n\n`;
    
    report += `=== RISK DISTRIBUTION ===\n`;
    const riskCounts = {
      Critical: customers.filter(c => c.predictedLiquidityStatus === 'Critical').length,
      Stress: customers.filter(c => c.predictedLiquidityStatus === 'Stress').length,
      Watch: customers.filter(c => c.predictedLiquidityStatus === 'Watch').length,
      Healthy: customers.filter(c => c.predictedLiquidityStatus === 'Healthy').length
    };
    
    Object.entries(riskCounts).forEach(([status, count]) => {
      const percentage = (count / customers.length * 100).toFixed(1);
      report += `${status}: ${count} customers (${percentage}%)\n`;
    });
    
    report += `\n=== DETAILED ASSESSMENTS ===\n\n`;
    
    customers.forEach((customer, index) => {
      report += `${index + 1}. ${customer.name}\n`;
      report += `   Industry: ${customer.industry}\n`;
      report += `   Size: ${customer.size}\n`;
      report += `   Risk Status: ${customer.predictedLiquidityStatus}\n`;
      report += `   RAG Score: ${customer.ragScore || 'N/A'}/100\n`;
      report += `   Stress Probability: ${customer.stressProbability}%\n`;
      report += `   Days to Potential Stress: ${customer.daysToPotentialStress}\n`;
      report += `   Total Exposure: $${(customer.totalExposure / 1000).toFixed(0)}K\n`;
      
      if (customer.keyRiskFactors.length > 0) {
        report += `   Key Risk Factors:\n`;
        customer.keyRiskFactors.forEach(factor => {
          report += `     - ${factor.description} (Impact: ${factor.impact}/100)\n`;
        });
      }
      
      report += `\n`;
    });
    
    return report;
  }
}