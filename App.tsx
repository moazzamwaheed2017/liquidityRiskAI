import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import SignupFlow from './components/SignupFlow';
import Dashboard from './components/Dashboard';
import VerificationPending from './components/VerificationPending';
import BankSetup from './components/BankSetup';
import PortfolioSetup from './components/PortfolioSetup'; // For setup flow
import UploadCSV from './components/UploadCSV'; // For sidebar navigation
import IntegrationHub from './components/IntegrationHub';
import RiskAssessment from './components/RiskAssessment';
import TaskManagement from './components/TaskManagement';
import { User, UserStatus, Bank, CorporateCustomer, CustomerPortfolio } from './types';

// Create simple placeholder components for missing ones
const CustomerList = ({ user, customers }: { user: any; customers: any[] }) => (
  <div className="p-8">
    <h1 className="text-3xl font-bold mb-6">Corporate Customers</h1>
    <p className="text-slate-600">View and manage {customers.length} corporate customers</p>
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6">
      <div className="grid grid-cols-3 gap-6">
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Customers</p>
          <p className="text-2xl font-bold text-slate-900">{customers.length}</p>
        </div>
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Exposure</p>
          <p className="text-2xl font-bold text-slate-900">
            ${(customers.reduce((sum, c) => sum + c.totalExposure, 0) / 1000000).toFixed(1)}M
          </p>
        </div>
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-xs font-bold text-slate-500 uppercase">At Risk</p>
          <p className="text-2xl font-bold text-slate-900">
            {customers.filter(c => c.predictedLiquidityStatus === 'Stress' || c.predictedLiquidityStatus === 'Critical').length}
          </p>
        </div>
      </div>
    </div>
  </div>
);

const RiskIndicators = ({ user, customers }: { user: any; customers: any[] }) => (
  <div className="p-8">
    <h1 className="text-3xl font-bold mb-6">Risk Indicators</h1>
    <p className="text-slate-600">Monitor risk thresholds and indicators for {customers.length} customers</p>
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6">
      <h3 className="text-xl font-bold mb-4">Key Risk Metrics</h3>
      <div className="space-y-4">
        {[
          { name: 'Days Sales Outstanding (DSO)', threshold: '45 days' },
          { name: 'Quick Ratio', threshold: '1.2' },
          { name: 'Customer Concentration', threshold: '40%' },
          { name: 'Cash Runway', threshold: '90 days' },
          { name: 'Payment Delay', threshold: '30 days' },
        ].map((metric, idx) => (
          <div key={idx} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg">
            <span className="font-medium">{metric.name}</span>
            <span className="text-blue-600 font-bold">{metric.threshold}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const RiskReports = ({ user, customers }: { user: any; customers: any[] }) => (
  <div className="p-8">
    <h1 className="text-3xl font-bold mb-6">Risk Reports</h1>
    <p className="text-slate-600">Generate and view risk reports for your portfolio</p>
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6">
      <button className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all">
        Generate New Report
      </button>
      <div className="mt-6">
        <h4 className="font-bold text-slate-900 mb-3">Recent Reports</h4>
        <div className="space-y-3">
          {['Portfolio Summary', 'High-Risk Analysis', 'Industry Benchmark'].map((report, idx) => (
            <div key={idx} className="p-4 border border-slate-200 rounded-lg flex justify-between items-center">
              <span>{report} Report</span>
              <button className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm">
                Download
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Mock data for demo
const MOCK_CUSTOMERS: CorporateCustomer[] = [
  {
    id: 'cust-1',
    name: 'TechFlow Solutions Inc.',
    industry: 'Technology/SaaS',
    size: 'Small ($1M-$10M revenue)',
    relationshipStartDate: '2023-01-15',
    totalExposure: 1500000,
    riskRating: 'High',
    predictedLiquidityStatus: 'Stress',
    stressProbability: 78,
    daysToPotentialStress: 45,
    lastAssessmentDate: new Date().toISOString(),
    keyRiskFactors: [
      {
        id: 'rf-1',
        indicatorId: 'CF-5',
        description: '40% of receivables overdue by 60+ days',
        impact: 85,
        confidence: 92,
        suggestedAction: 'Initiate collections process and review credit terms',
        status: 'Active',
        detectedDate: '2024-01-10'
      },
      {
        id: 'rf-2',
        indicatorId: 'CF-6',
        description: 'Top 2 customers represent 65% of revenue',
        impact: 75,
        confidence: 88,
        suggestedAction: 'Diversify customer base with sales initiatives',
        status: 'Active',
        detectedDate: '2024-01-08'
      }
    ],
    ragScore: 45,
    ragInsights: [],
    ragConfidence: 0
  },
  {
    id: 'cust-2',
    name: 'Urban Manufacturing Co.',
    industry: 'Manufacturing',
    size: 'Medium ($10M-$50M revenue)',
    relationshipStartDate: '2022-03-20',
    totalExposure: 3500000,
    riskRating: 'Medium',
    predictedLiquidityStatus: 'Watch',
    stressProbability: 42,
    daysToPotentialStress: 72,
    lastAssessmentDate: new Date().toISOString(),
    keyRiskFactors: [
      {
        id: 'rf-3',
        indicatorId: 'CF-7',
        description: 'Supplier payments delayed by average 12 days',
        impact: 60,
        confidence: 78,
        suggestedAction: 'Review supplier terms and negotiate extensions',
        status: 'Monitoring',
        detectedDate: '2024-01-05'
      }
    ],
    ragScore: 65,
    ragInsights: [],
    ragConfidence: 0
  },
  {
    id: 'cust-3',
    name: 'GreenEnergy Utilities',
    industry: 'Energy',
    size: 'Large ($50M-$250M revenue)',
    relationshipStartDate: '2021-11-05',
    totalExposure: 8000000,
    riskRating: 'Low',
    predictedLiquidityStatus: 'Healthy',
    stressProbability: 15,
    daysToPotentialStress: 120,
    lastAssessmentDate: new Date().toISOString(),
    keyRiskFactors: [],
    ragScore: 85,
    ragInsights: [],
    ragConfidence: 0
  }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cashflow_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [customers, setCustomers] = useState<CorporateCustomer[]>(() => {
    const saved = localStorage.getItem('cashflow_customers');
    return saved ? JSON.parse(saved) : MOCK_CUSTOMERS;
  });

  const [portfolios, setPortfolios] = useState<CustomerPortfolio[]>([
    {
      id: 'port-1',
      name: 'Commercial Portfolio',
      description: 'Primary corporate lending portfolio',
      totalCustomers: 3,
      totalExposure: 13000000,
      atRiskCount: 1,
      averageStressProbability: 45,
      customers: MOCK_CUSTOMERS
    }
  ]);

  const handleSignupSuccess = (userData: User) => {
    setUser(userData);
    localStorage.setItem('cashflow_user', JSON.stringify(userData));
  };

  const handleSimulatedVerification = () => {
    if (user) {
      const verifiedUser = { ...user, status: UserStatus.SETUP };
      setUser(verifiedUser);
      localStorage.setItem('cashflow_user', JSON.stringify(verifiedUser));
    }
  };

  const handleBankSetupComplete = (bank: Bank) => {
    if (user) {
      const portfolioSetupUser = { 
        ...user, 
        bank,
        status: UserStatus.PORTFOLIO_SETUP 
      };
      setUser(portfolioSetupUser);
      localStorage.setItem('cashflow_user', JSON.stringify(portfolioSetupUser));
    }
  };

  const handlePortfolioSetupComplete = (customerList: CorporateCustomer[]) => {
    if (user) {
      setCustomers(customerList);
      localStorage.setItem('cashflow_customers', JSON.stringify(customerList));
      
      const integrationsPendingUser = {
        ...user,
        status: UserStatus.INTEGRATIONS_PENDING
      };
      setUser(integrationsPendingUser);
      localStorage.setItem('cashflow_user', JSON.stringify(integrationsPendingUser));
    }
  };

  const handleIntegrationsComplete = (connectedIds: string[]) => {
    if (user && user.bank) {
      const riskAssessmentUser = {
        ...user,
        bank: { ...user.bank, connectedIntegrations: connectedIds },
        status: UserStatus.RISK_ASSESSMENT
      };
      setUser(riskAssessmentUser);
      localStorage.setItem('cashflow_user', JSON.stringify(riskAssessmentUser));
    }
  };

  const handleRiskAssessmentComplete = (updatedCustomers: CorporateCustomer[]) => {
    if (user) {
      setCustomers(updatedCustomers);
      localStorage.setItem('cashflow_customers', JSON.stringify(updatedCustomers));
      
      const taskUser = {
        ...user,
        status: UserStatus.TASK_REMEDIATION
      };
      setUser(taskUser);
      localStorage.setItem('cashflow_user', JSON.stringify(taskUser));
    }
  };

  const handleRemediationComplete = () => {
    if (user) {
      const activeUser = {
        ...user,
        status: UserStatus.ACTIVE
      };
      setUser(activeUser);
      localStorage.setItem('cashflow_user', JSON.stringify(activeUser));
    }
  };

  const handleVerificationFailure = () => {
    logout();
  };

  const logout = () => {
    setUser(null);
    setCustomers([]);
    setPortfolios([]);
    localStorage.removeItem('cashflow_user');
    localStorage.removeItem('cashflow_customers');
    localStorage.removeItem('cashflow_portfolios');
    localStorage.removeItem('cashflow_users_db');
  };

  return (
    <Router>
      <Layout user={user}>
        <Routes>
          <Route 
            path="/signup" 
            element={
              user ? <Navigate to="/dashboard" /> : <SignupFlow onSuccess={handleSignupSuccess} />
            } 
          />
          
          <Route 
            path="/dashboard" 
            element={
              !user ? <Navigate to="/signup" /> : 
              user.status === UserStatus.PENDING ? (
                <VerificationPending 
                  user={user} 
                  onVerify={handleSimulatedVerification} 
                  onFail={handleVerificationFailure}
                />
              ) :
              user.status === UserStatus.SETUP ? (
                <BankSetup 
                  domain={user.domain}
                  onComplete={handleBankSetupComplete}
                />
              ) :
              user.status === UserStatus.PORTFOLIO_SETUP ? (
                <PortfolioSetup 
                  user={user}
                  onComplete={handlePortfolioSetupComplete}
                />
              ) :
              user.status === UserStatus.INTEGRATIONS_PENDING ? (
                <IntegrationHub 
                  user={user}
                  customers={customers}
                  onComplete={handleIntegrationsComplete}
                />
              ) :
              user.status === UserStatus.RISK_ASSESSMENT ? (
                <RiskAssessment 
                  user={user}
                  customers={customers}
                  onComplete={handleRiskAssessmentComplete}
                />
              ) :
              user.status === UserStatus.TASK_REMEDIATION ? (
                <TaskManagement 
                  user={user}
                  customers={customers}
                  onComplete={handleRemediationComplete}
                />
              ) :
              <Dashboard user={user} customers={customers} />
            } 
          />

          {/* New Routes for Left Sidebar Navigation */}
          <Route 
            path="/customers" 
            element={
              !user || user.status !== UserStatus.ACTIVE ? <Navigate to="/dashboard" /> :
              <CustomerList user={user} customers={customers} />
            } 
          />

          <Route 
            path="/indicators" 
            element={
              !user || user.status !== UserStatus.ACTIVE ? <Navigate to="/dashboard" /> :
              <RiskIndicators user={user} customers={customers} />
            } 
          />

          <Route 
            path="/reports" 
            element={
              !user || user.status !== UserStatus.ACTIVE ? <Navigate to="/dashboard" /> :
              <RiskReports user={user} customers={customers} />
            } 
          />

          <Route 
            path="/portfolio" 
            element={
              !user || user.status !== UserStatus.ACTIVE ? <Navigate to="/dashboard" /> :
              <UploadCSV user={user} />
            } 
          />

          {/* Integration route removed from sidebar but kept for setup flow */}
          <Route 
            path="/integrations" 
            element={
              !user || (user.status !== UserStatus.ACTIVE && user.status !== UserStatus.INTEGRATIONS_PENDING) ? <Navigate to="/dashboard" /> :
              <IntegrationHub user={user} customers={customers} onComplete={handleIntegrationsComplete} />
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </Layout>
      
      {user && (
        <button 
          onClick={logout}
          className="fixed bottom-6 right-6 px-4 py-2 bg-slate-800 text-white text-xs rounded-full opacity-50 hover:opacity-100 transition-opacity z-50 shadow-lg"
        >
          Reset Demo (Logout)
        </button>
      )}
    </Router>
  );
};

export default App;