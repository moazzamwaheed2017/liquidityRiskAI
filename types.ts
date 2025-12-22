export enum UserRole {
  ADMIN = 'Bank Admin',
  OFFICER = 'Risk Officer',
  MANAGER = 'Portfolio Manager',
  HEAD = 'Risk Head'
}

export enum UserStatus {
  PENDING = 'Pending Verification',
  VERIFIED = 'Verified',
  SETUP = 'Bank Setup Required',
  PORTFOLIO_SETUP = 'Portfolio Setup Required',
  INTEGRATIONS_PENDING = 'Data Sources Pending',
  RISK_ASSESSMENT = 'Risk Assessment',
  TASK_REMEDIATION = 'Risk Mitigation',
  ACTIVE = 'Active'
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  password?: string;
  role: UserRole;
  domain: string;
  status: UserStatus;
  createdAt: string;
  bank?: Bank;
}

export interface Bank {
  name: string;
  regions: string[];
  customerSegments: string[];
  totalPortfolio: number;
  connectedIntegrations?: string[];
}

export interface CorporateCustomer {
  ragInsights: any[];
  id: string;
  name: string;
  industry: string;
  size: string; // Annual revenue range
  relationshipStartDate: string;
  totalExposure: number;
  riskRating: 'Low' | 'Medium' | 'High' | 'Critical';
  predictedLiquidityStatus: 'Healthy' | 'Watch' | 'Stress' | 'Critical';
  stressProbability: number; // 0-100%
  daysToPotentialStress: number; // 0-90 days
  lastAssessmentDate: string;
  keyRiskFactors: RiskFactor[];
  ragScore: number;
  ragConfidence: number;
}

export interface TransactionPattern {
  id: string;
  customerId: string;
  type: 'Inflow' | 'Outflow';
  category: 'Receivables' | 'Payroll' | 'Loan Payments' | 'Supplier Payments' | 'Tax Payments' | 'Other';
  amount: number;
  date: string;
  expectedDate: string;
  isDelayed: boolean;
  delayDays: number;
  counterparty: string;
  isRecurring: boolean;
}

export interface FinancialIndicator {
  id: string;
  code: string; // e.g., "CF-1", "LIQ-3", "PAY-2"
  name: string;
  description: string;
  currentValue: number;
  previousValue: number;
  trend: 'Improving' | 'Stable' | 'Deteriorating' | 'Volatile';
  severity: 'Low' | 'Medium' | 'High' | 'Critical' | 'Unknown' | 'N/A';
  threshold: number;
  weight: number; // For risk scoring
  unit: string;
}

export interface RiskFactor {
  id: string;
  indicatorId: string;
  description: string;
  impact: number; // 0-100
  confidence: number; // 0-100
  suggestedAction: string;
  status: 'Active' | 'Monitoring' | 'Mitigated';
  detectedDate: string;
}

export interface LiquidityAlert {
  id: string;
  customerId: string;
  type: 'Warning' | 'Critical' | 'Info';
  title: string;
  description: string;
  triggerIndicator: string;
  severity: 'Low' | 'Medium' | 'High';
  createdAt: string;
  acknowledged: boolean;
  dueDate: string;
}

export interface CustomerPortfolio {
  id: string;
  name: string;
  description: string;
  totalCustomers: number;
  totalExposure: number;
  atRiskCount: number;
  averageStressProbability: number;
  customers: CorporateCustomer[];
}