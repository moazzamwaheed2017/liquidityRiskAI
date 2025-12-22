export interface BankingKnowledgeDocument {
  id: string;
  title: string;
  content: string;
  source: string;
  category: 'Regulatory' | 'Industry' | 'Best Practices' | 'Economic Indicators' | 'Case Studies' | 'Risk Patterns';
  industry?: string;
  size?: string;
  riskFactor?: string;
  relevance_score?: number;
  createdAt: string;
}

export const BANKING_KNOWLEDGE_BASE: BankingKnowledgeDocument[] = [
  {
    id: 'kb-001',
    title: 'Basel III Liquidity Coverage Ratio Requirements',
    content: 'Banks must maintain sufficient high-quality liquid assets to cover net cash outflows over a 30-day stress period. Minimum LCR requirement is 100%. For corporate customers, key indicators include: Days Cash on Hand < 30 = Critical, 30-45 = Warning, >45 = Healthy. Early warning signs include declining quick ratio and increasing DSO.',
    source: 'Basel Committee on Banking Supervision',
    category: 'Regulatory',
    riskFactor: 'Liquidity Risk',
    createdAt: '2024-01-15'
  },
  {
    id: 'kb-002',
    title: 'Manufacturing Industry Cash Flow Benchmarks',
    content: 'Average DSO (Days Sales Outstanding) for manufacturing: 45 days (Healthy), 45-60 days (Warning), >60 days (Critical). Quick Ratio benchmark: >1.2 (Healthy), 1.0-1.2 (Warning), <1.0 (Critical). Industry average cash conversion cycle: 60 days. Watch for inventory buildup and supplier payment delays.',
    source: 'Industry Financial Analysis Report 2024',
    category: 'Industry',
    industry: 'Manufacturing',
    riskFactor: 'Operational Risk',
    createdAt: '2024-02-20'
  },
  {
    id: 'kb-003',
    title: 'Technology/SaaS Industry Risk Indicators',
    content: 'SaaS companies: Burn rate > 20% monthly = Critical. Customer concentration > 40% = High risk. Recurring revenue growth < 15% quarterly = Warning. Cash runway < 6 months = Immediate intervention required. Monitor subscription churn and customer acquisition costs.',
    source: 'SaaS Capital Benchmarking Study',
    category: 'Industry',
    industry: 'Technology/SaaS',
    riskFactor: 'Business Model Risk',
    createdAt: '2024-01-30'
  },
  {
    id: 'kb-004',
    title: 'Early Warning Signs of Corporate Distress',
    content: 'Early indicators: 1) Increasing DSO trend over 2 consecutive quarters, 2) Declining quick ratio below industry average, 3) Overdraft facility usage > 80%, 4) Supplier payment delays > 10 days, 5) Customer concentration > 50%, 6) Declining gross margins, 7) Increasing debt-to-equity ratio.',
    source: 'Corporate Bankruptcy Prediction Study',
    category: 'Risk Patterns',
    riskFactor: 'Early Warning',
    createdAt: '2024-03-10'
  },
  {
    id: 'kb-005',
    title: 'IFRS 9 Expected Credit Loss Models',
    content: 'Three-stage model: Stage 1 - 12-month expected losses (performing), Stage 2 - Lifetime expected losses (credit deteriorated), Stage 3 - Credit-impaired. For corporate loans, key triggers include: DSO increase > 30%, quick ratio decline > 20%, payment delays > 15 days, customer concentration increase > 10%.',
    source: 'International Financial Reporting Standards',
    category: 'Regulatory',
    riskFactor: 'Credit Risk',
    createdAt: '2024-02-15'
  },
  {
    id: 'kb-006',
    title: 'Retail Industry Seasonality Patterns',
    content: 'Retail businesses typically experience: Q4 peak (35% of annual revenue), Q1 trough. Inventory turnover < 4x annually indicates liquidity risk. Payment delays > 15 days during off-peak seasons = Warning sign. Watch for increasing inventory days and declining same-store sales.',
    source: 'Retail Industry Association',
    category: 'Industry',
    industry: 'Retail/E-commerce',
    riskFactor: 'Seasonality Risk',
    createdAt: '2024-01-25'
  },
  {
    id: 'kb-007',
    title: 'Construction Industry Risk Factors',
    content: 'Key risks: 1) Retention amounts (5-10% held until project completion), 2) Progress payment delays (30-60 days common), 3) Material cost volatility, 4) Bonding requirements. Healthy companies maintain 20% cash buffer of project value. Monitor project backlog and change order frequency.',
    source: 'Construction Financial Management Association',
    category: 'Industry',
    industry: 'Construction',
    riskFactor: 'Project Risk',
    createdAt: '2024-02-28'
  },
  {
    id: 'kb-008',
    title: 'Healthcare Provider Payment Patterns',
    content: 'Healthcare providers: Insurance reimbursement delays average 45-60 days. Medicare/Medicaid payments: 60-90 days. Private insurance: 30-45 days. Cash reserves should cover at least 90 days of operations. Monitor claims denial rates and payer mix concentration.',
    source: 'Healthcare Financial Management Association',
    category: 'Industry',
    industry: 'Healthcare',
    riskFactor: 'Reimbursement Risk',
    createdAt: '2024-03-05'
  },
  {
    id: 'kb-009',
    title: 'Supply Chain Concentration Risk',
    content: 'Supplier concentration > 40% represents high risk. Dual sourcing recommended for critical components. Payment term extensions > 15 days indicate supply chain stress. Monitor supplier financial health and geographic concentration.',
    source: 'Supply Chain Risk Management Guide',
    category: 'Risk Patterns',
    riskFactor: 'Supply Chain Risk',
    createdAt: '2024-02-10'
  },
  {
    id: 'kb-010',
    title: 'Interest Rate Sensitivity for SMEs',
    content: 'When interest rates increase by 2%: SMEs experience 15-25% cash flow pressure. Manufacturing working capital requirements increase by 20%. Construction companies face 30% higher financing costs. Monitor floating rate debt exposure and interest coverage ratio.',
    source: 'Federal Reserve Economic Analysis',
    category: 'Economic Indicators',
    riskFactor: 'Interest Rate Risk',
    createdAt: '2024-01-20'
  },
  {
    id: 'kb-011',
    title: 'Customer Concentration Mitigation Strategies',
    content: 'For customer concentration > 40%: 1) Implement customer diversification strategy, 2) Require credit insurance for major customers, 3) Negotiate shorter payment terms for concentrated customers, 4) Monitor customer financials quarterly, 5) Establish contingency plans for key customer loss.',
    source: 'Commercial Banking Best Practices',
    category: 'Best Practices',
    riskFactor: 'Concentration Risk',
    createdAt: '2024-03-15'
  },
  {
    id: 'kb-012',
    title: 'Cash Conversion Cycle Optimization',
    content: 'Optimal CCC benchmarks by industry: Manufacturing: 60 days, Retail: 45 days, Services: 30 days. Strategies: 1) Negotiate better supplier terms, 2) Improve inventory turnover, 3) Accelerate receivables collection, 4) Use supply chain financing. CCC increase > 20% indicates operational inefficiencies.',
    source: 'Working Capital Management Study',
    category: 'Best Practices',
    riskFactor: 'Operational Efficiency',
    createdAt: '2024-02-25'
  }
];

// Industry-specific risk weightings
export const INDUSTRY_RISK_WEIGHTS = {
  'Technology/SaaS': {
    customerConcentration: 0.25,
    burnRate: 0.30,
    cashRunway: 0.25,
    revenueGrowth: 0.20
  },
  'Manufacturing': {
    inventoryTurnover: 0.20,
    dso: 0.25,
    quickRatio: 0.20,
    supplierConcentration: 0.15,
    capexIntensity: 0.20
  },
  'Retail/E-commerce': {
    inventoryDays: 0.25,
    grossMargin: 0.20,
    sameStoreSales: 0.20,
    customerAcquisitionCost: 0.15,
    seasonalVariation: 0.20
  },
  'Healthcare': {
    reimbursementDelay: 0.30,
    payerConcentration: 0.25,
    regulatoryCompliance: 0.25,
    equipmentLeases: 0.20
  },
  'Construction': {
    projectConcentration: 0.30,
    retentionAmounts: 0.25,
    progressBilling: 0.25,
    bondingRequirements: 0.20
  },
  'Professional Services': {
    employeeUtilization: 0.25,
    billingRate: 0.20,
    clientConcentration: 0.30,
    projectMargin: 0.25
  }
};

// Risk factor severity mapping
export const RISK_SEVERITY_MAPPING = {
  'Critical': {
    scoreRange: [0, 30],
    color: '#ef4444',
    action: 'Immediate intervention required',
    frequency: 'Daily monitoring'
  },
  'High': {
    scoreRange: [31, 50],
    color: '#f97316',
    action: 'Close monitoring and plan development',
    frequency: 'Weekly review'
  },
  'Medium': {
    scoreRange: [51, 70],
    color: '#eab308',
    action: 'Regular monitoring',
    frequency: 'Monthly review'
  },
  'Low': {
    scoreRange: [71, 100],
    color: '#22c55e',
    action: 'Routine monitoring',
    frequency: 'Quarterly review'
  }
};

export function calculateRiskSeverity(score: number): 'Low' | 'Medium' | 'High' | 'Critical' {
  if (score <= 30) return 'Critical';
  if (score <= 50) return 'High';
  if (score <= 70) return 'Medium';
  return 'Low';
}