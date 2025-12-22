import { CorporateCustomer, TransactionPattern } from '../types';
import { getIndustryThresholds } from './riskThresholds';

export class DataValidator {
  
  static validateCustomerData(customer: Partial<CorporateCustomer>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Name validation
    if (!customer.name || customer.name.trim().length < 2) {
      errors.push('Company name must be at least 2 characters');
    }
    
    if (customer.name && customer.name.length > 100) {
      errors.push('Company name cannot exceed 100 characters');
    }
    
    // Industry validation
    if (!customer.industry) {
      errors.push('Industry is required');
    }
    
    // Size validation
    if (!customer.size) {
      errors.push('Company size is required');
    }
    
    // Total exposure validation
    if (customer.totalExposure === undefined || customer.totalExposure === null) {
      errors.push('Total exposure is required');
    } else if (customer.totalExposure < 0) {
      errors.push('Total exposure cannot be negative');
    } else if (customer.totalExposure > 1000000000) { // $1B limit
      errors.push('Total exposure cannot exceed $1 billion');
    } else if (customer.totalExposure < 1000) {
      errors.push('Total exposure seems too low. Minimum $1,000');
    }
    
    // Industry-specific validation
    if (customer.industry && customer.totalExposure) {
      const industry = customer.industry;
      const exposure = customer.totalExposure;
      
      if (industry === 'Technology/SaaS' && exposure > 50000000) {
        errors.push('SaaS companies typically have exposure under $50M');
      }
      
      if (industry === 'Manufacturing' && exposure > 200000000) {
        errors.push('Manufacturing companies typically have exposure under $200M');
      }
    }
    
    // Relationship date validation
    if (customer.relationshipStartDate) {
      const startDate = new Date(customer.relationshipStartDate);
      const now = new Date();
      
      if (startDate > now) {
        errors.push('Relationship start date cannot be in the future');
      }
      
      if (startDate.getFullYear() < 1900) {
        errors.push('Relationship start date seems invalid');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  static validateTransactionData(transaction: Partial<TransactionPattern>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Amount validation
    if (transaction.amount === undefined || transaction.amount === null) {
      errors.push('Transaction amount is required');
    } else if (transaction.amount <= 0) {
      errors.push('Transaction amount must be positive');
    } else if (transaction.amount > 100000000) { // $100M limit
      errors.push('Transaction amount cannot exceed $100 million');
    }
    
    // Date validation
    if (transaction.date) {
      const date = new Date(transaction.date);
      const now = new Date();
      
      if (date > now) {
        errors.push('Transaction date cannot be in the future');
      }
      
      if (date.getFullYear() < 2000) {
        errors.push('Transaction date seems too far in the past');
      }
    }
    
    // Expected date validation
    if (transaction.expectedDate && transaction.date) {
      const actualDate = new Date(transaction.date);
      const expectedDate = new Date(transaction.expectedDate);
      
      if (actualDate < expectedDate) {
        errors.push('Actual date cannot be before expected date');
      }
    }
    
    // Counterparty validation
    if (!transaction.counterparty || transaction.counterparty.trim().length < 1) {
      errors.push('Counterparty is required');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  static sanitizeCustomerInput(customer: any): CorporateCustomer {
    // Remove any potentially malicious fields
    const sanitized = { ...customer };
    
    // Sanitize string fields
    const stringFields = ['name', 'industry', 'size', 'riskRating', 'predictedLiquidityStatus'];
    stringFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = sanitized[field].toString().trim().substring(0, 500);
      }
    });
    
    // Ensure numeric fields are numbers
    const numericFields = ['totalExposure', 'stressProbability', 'daysToPotentialStress', 'ragScore', 'ragConfidence'];
    numericFields.forEach(field => {
      if (sanitized[field] !== undefined) {
        const num = Number(sanitized[field]);
        sanitized[field] = isNaN(num) ? 0 : Math.abs(num);
      }
    });
    
    // Ensure stress probability is between 0-100
    if (sanitized.stressProbability !== undefined) {
      sanitized.stressProbability = Math.max(0, Math.min(100, sanitized.stressProbability));
    }
    
    // Ensure days to stress is positive
    if (sanitized.daysToPotentialStress !== undefined) {
      sanitized.daysToPotentialStress = Math.max(1, sanitized.daysToPotentialStress);
    }
    
    // Ensure keyRiskFactors is an array
    if (!Array.isArray(sanitized.keyRiskFactors)) {
      sanitized.keyRiskFactors = [];
    }
    
    // Add ID if missing
    if (!sanitized.id) {
      sanitized.id = `cust-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    
    // Add last assessment date if missing
    if (!sanitized.lastAssessmentDate) {
      sanitized.lastAssessmentDate = new Date().toISOString();
    }
    
    return sanitized as CorporateCustomer;
  }
  
  static validatePortfolioData(customers: CorporateCustomer[]): { 
    isValid: boolean; 
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Check portfolio size
    if (customers.length === 0) {
      errors.push('Portfolio must contain at least one customer');
    }
    
    if (customers.length > 1000) {
      warnings.push('Large portfolio detected. Performance may be impacted');
    }
    
    // Check for duplicates
    const names = customers.map(c => c.name.toLowerCase().trim());
    const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
    if (duplicates.length > 0) {
      warnings.push(`Found ${duplicates.length} potential duplicate customers`);
    }
    
    // Validate each customer
    customers.forEach((customer, index) => {
      const validation = this.validateCustomerData(customer);
      if (!validation.isValid) {
        errors.push(`Customer ${index + 1} (${customer.name}): ${validation.errors.join(', ')}`);
      }
    });
    
    // Check exposure distribution
    const totalExposure = customers.reduce((sum, c) => sum + c.totalExposure, 0);
    if (totalExposure > 10000000000) { // $10B limit
      warnings.push('Total portfolio exposure exceeds $10 billion');
    }
    
    // Check risk concentration
    const highRiskCustomers = customers.filter(c => 
      c.predictedLiquidityStatus === 'Stress' || c.predictedLiquidityStatus === 'Critical'
    );
    const highRiskExposure = highRiskCustomers.reduce((sum, c) => sum + c.totalExposure, 0);
    const highRiskPercentage = (highRiskExposure / totalExposure) * 100;
    
    if (highRiskPercentage > 20) {
      warnings.push(`High-risk exposure concentration: ${highRiskPercentage.toFixed(1)}% of portfolio`);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  static formatCurrency(amount: number): string {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(2)}M`;
    } else if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(2)}K`;
    }
    return `$${amount.toFixed(2)}`;
  }
  
  static parseCurrency(input: string): number {
    // Remove currency symbols and commas
    const clean = input.replace(/[$,]/g, '').trim();
    
    // Handle suffixes like K, M
    const match = clean.match(/^([\d.]+)([KkMm])?$/);
    if (!match) return 0;
    
    let value = parseFloat(match[1]);
    const suffix = match[2]?.toUpperCase();
    
    if (suffix === 'K') {
      value *= 1000;
    } else if (suffix === 'M') {
      value *= 1000000;
    }
    
    return isNaN(value) ? 0 : value;
  }
}