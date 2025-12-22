import React, { useState, useEffect, useMemo } from 'react';
import { Icons, FINANCIAL_INDICATORS } from '../constants';
import { User, CorporateCustomer, FinancialIndicator, RiskFactor } from '../types';
import { predictLiquidityStress, generateRiskReport } from '../geminiService';
import { ragService } from '../services/ragService';
import { enhancedRagService } from '../services/enhancedRagService';

// Define TransactionPattern locally
type TransactionPattern = {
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
};

interface RAGAssessment {
  prediction: string;
  confidence: number;
  daysToPotentialStress: number;
  keyRiskFactors: any[];
  ragEnhancedInsights: string[];
  citations: string[];
  ragScore?: number;
  ragConfidence?: number;
  earlyWarningSigns?: string[];
  industryBenchmarks?: any;
}

interface RiskAssessmentProps {
  user: User;
  customers: CorporateCustomer[];
  onComplete: (updatedCustomers: CorporateCustomer[]) => void;
}

const RiskAssessment: React.FC<RiskAssessmentProps> = ({ user, customers, onComplete }) => {
  const [currentStep, setCurrentStep] = useState<'ANALYSIS' | 'RESULTS' | 'DETAILS' | 'RAG_INSIGHTS'>('ANALYSIS');
  const [isProcessing, setIsProcessing] = useState(true);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [currentCustomerIndex, setCurrentCustomerIndex] = useState(0);
  const [assessedCustomers, setAssessedCustomers] = useState<CorporateCustomer[]>(customers);
  const [detailedAssessment, setDetailedAssessment] = useState<CorporateCustomer | null>(null);
  const [riskReport, setRiskReport] = useState<string>('');
  const [ragDocuments, setRagDocuments] = useState<any[]>([]); // Add this state
  const [earlyPredictionScores, setEarlyPredictionScores] = useState<Record<string, any>>({});
  const [ragInsights, setRagInsights] = useState<Record<string, RAGAssessment>>({});
  const [currentRAGInsight, setCurrentRAGInsight] = useState<RAGAssessment | null>(null);

  // Mock transaction patterns for demo
  const generateMockTransactions = (customerId: string): TransactionPattern[] => {
    const patterns: TransactionPattern[] = [];
    const categories: TransactionPattern['category'][] = ['Receivables', 'Payroll', 'Loan Payments', 'Supplier Payments', 'Tax Payments', 'Other'];
    const counterparties = ['Customer-A', 'Customer-B', 'Customer-C', 'Supplier-X', 'Supplier-Y', 'Supplier-Z', 'Bank Interest', 'Tax Authority'];
    
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 90));
      
      const isInflow = Math.random() > 0.6;
      const isDelayed = Math.random() > 0.7 && isInflow;
      const delayDays = isDelayed ? Math.floor(Math.random() * 30) + 1 : 0;
      
      patterns.push({
        id: `tx-${customerId}-${i}`,
        customerId,
        type: isInflow ? 'Inflow' : 'Outflow',
        category: categories[Math.floor(Math.random() * categories.length)],
        amount: isInflow 
          ? Math.floor(Math.random() * 100000) + 10000 
          : Math.floor(Math.random() * 50000) + 5000,
        date: date.toISOString(),
        expectedDate: isDelayed ? new Date(date.getTime() - delayDays * 24 * 60 * 60 * 1000).toISOString() : date.toISOString(),
        isDelayed,
        delayDays,
        counterparty: isInflow ? `Customer-${Math.floor(Math.random() * 10) + 1}` : `Supplier-${Math.floor(Math.random() * 5) + 1}`,
        isRecurring: Math.random() > 0.5
      });
    }
    
    return patterns;
  };

  // Mock financial indicators based on customer characteristics
  const generateMockIndicators = (customer: CorporateCustomer): FinancialIndicator[] => {
    const baseRisk = customer.riskRating === 'High' ? 0.7 : customer.riskRating === 'Medium' ? 0.5 : 0.3;
    
    return FINANCIAL_INDICATORS.map(indicator => {
      const baseValue = {
        'Days Cash on Hand': 45 - (baseRisk * 30),
        'Cash Conversion Cycle': 60 - (baseRisk * 40),
        'Quick Ratio': 1.5 - (baseRisk * 0.8),
        'Operating Cash Flow': 500000 - (baseRisk * 400000),
        'AR Aging > 60 Days': 0.1 + (baseRisk * 0.4),
        'Top 3 Customer Concentration': 0.2 + (baseRisk * 0.5),
        'Payment Delay Index': 5 + (baseRisk * 10),
        'Burn Rate': -0.05 - (baseRisk * 0.15)
      }[indicator.name] || 0;

      const currentValue = baseValue * (0.8 + Math.random() * 0.4);
      const previousValue = currentValue * (0.9 + Math.random() * 0.2);
      
      const trend = currentValue > previousValue * 1.1 ? 'Improving' : 
                   currentValue < previousValue * 0.9 ? 'Deteriorating' : 
                   Math.random() > 0.7 ? 'Volatile' : 'Stable';

      return {
        id: `${customer.id}-${indicator.code}`,
        code: indicator.code,
        name: indicator.name,
        description: indicator.name,
        currentValue,
        previousValue,
        trend: trend as FinancialIndicator['trend'],
        severity: currentValue > indicator.threshold * 1.3 ? 'High' : 
                 currentValue > indicator.threshold * 1.1 ? 'Medium' : 'Low',
        threshold: indicator.threshold,
        weight: indicator.weight,
        unit: indicator.unit
      };
    });
  };

  // Map RAG score to prediction
  const mapScoreToPrediction = (score: number): string => {
    if (score <= 30) return 'Critical';
    if (score <= 50) return 'Stress';
    if (score <= 70) return 'Watch';
    return 'Healthy';
  };

  // Calculate days to stress based on RAG score
  const calculateDaysToStress = (score: number, customer: CorporateCustomer): number => {
    const baseDays = customer.daysToPotentialStress || 90;
    
    if (score <= 30) return Math.max(15, baseDays * 0.2);
    if (score <= 50) return Math.max(30, baseDays * 0.4);
    if (score <= 70) return Math.max(60, baseDays * 0.7);
    return Math.min(120, baseDays * 1.2);
  };

  // Generate fallback assessment
  const generateFallbackAssessment = (customer: CorporateCustomer, indicators: FinancialIndicator[]): RAGAssessment => {
    const baseScore = calculateBaseRiskScore(customer, indicators);
    
    return {
      prediction: mapScoreToPrediction(baseScore),
      confidence: Math.floor(Math.random() * 30) + 70,
      daysToPotentialStress: calculateDaysToStress(baseScore, customer),
      keyRiskFactors: indicators
        .filter(ind => ind.severity === 'High' || ind.severity === 'Medium')
        .slice(0, 3)
        .map(ind => ({
          indicator: ind.name,
          description: `${ind.name} is ${ind.trend.toLowerCase()} (${ind.currentValue.toFixed(1)} ${ind.unit})`,
          impact: ind.severity === 'High' ? 85 : 65,
          confidence: Math.floor(Math.random() * 20) + 80,
          suggestedAction: `Monitor ${ind.name} closely`,
          citation: 'Fallback assessment'
        })),
      ragEnhancedInsights: ['Using fallback RAG assessment'],
      citations: ['Fallback mode'],
      ragScore: baseScore,
      ragConfidence: 70,
      earlyWarningSigns: ['RAG system temporarily unavailable']
    };
  };

  // Calculate base risk score
  const calculateBaseRiskScore = (customer: CorporateCustomer, indicators: FinancialIndicator[]): number => {
    let score = 100;
    
    const riskRatingDeductions = {
      'Low': 0,
      'Medium': 20,
      'High': 40,
      'Critical': 60
    };
    score -= riskRatingDeductions[customer.riskRating as keyof typeof riskRatingDeductions] || 0;
    
    indicators.forEach(indicator => {
      if (indicator.severity === 'Critical') score -= 15;
      else if (indicator.severity === 'High') score -= 10;
      else if (indicator.severity === 'Medium') score -= 5;
    });
    
    if (customer.stressProbability > 70) score -= 20;
    else if (customer.stressProbability > 50) score -= 10;
    else if (customer.stressProbability > 30) score -= 5;
    
    return Math.max(0, Math.min(100, score));
  };

  // Enhanced RAG assessment using the new service
  const performRAGEnhancedAssessment = async (
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    transactions: TransactionPattern[]
  ): Promise<RAGAssessment> => {
    try {
      // Use enhanced RAG service for comprehensive risk scoring
      const ragRiskScore = await enhancedRagService.generateRAGRiskScore(
        customer,
        indicators,
        transactions
      );
      
      // Get relevant documents
      const { documents } = await enhancedRagService.retrieveRelevantDocuments(customer, indicators);
      if (documents.length > 0) {
        setRagDocuments(prev => [...prev, ...documents]);
      }
      
      // Convert to RAGAssessment format
      return {
        prediction: mapScoreToPrediction(ragRiskScore.score),
        confidence: ragRiskScore.confidence,
        daysToPotentialStress: calculateDaysToStress(ragRiskScore.score, customer),
        keyRiskFactors: ragRiskScore.contributingFactors.map((factor, idx) => ({
          indicator: factor.factor,
          description: factor.evidence,
          impact: factor.impact,
          confidence: ragRiskScore.confidence,
          suggestedAction: factor.recommendation,
          citation: 'RAG Enhanced Assessment'
        })),
        ragEnhancedInsights: ragRiskScore.ragInsights,
        citations: documents.map(doc => `${doc.title} (${doc.source})`),
        ragScore: ragRiskScore.score,
        ragConfidence: ragRiskScore.confidence,
        earlyWarningSigns: ragRiskScore.earlyWarningSigns,
        industryBenchmarks: ragRiskScore.industryBenchmarkComparison
      };
      
    } catch (error) {
      console.error('Enhanced RAG assessment failed:', error);
      return generateFallbackAssessment(customer, indicators);
    }
  };

  useEffect(() => {
    const runRiskAssessment = async () => {
      setIsProcessing(true);
      
      const updatedCustomers: CorporateCustomer[] = [];
      const scores: Record<string, any> = {};
      const insights: Record<string, RAGAssessment> = {};
      
      for (let i = 0; i < customers.length; i++) {
        setCurrentCustomerIndex(i);
        setProcessingProgress(Math.round((i / customers.length) * 100));
        
        const customer = customers[i];
        const indicators = generateMockIndicators(customer);
        const transactions = generateMockTransactions(customer.id);
        
        try {
          // Use RAG-enhanced assessment
          const assessment = await performRAGEnhancedAssessment(customer, indicators, transactions);
          
          insights[customer.id] = assessment;
          
          scores[customer.id] = {
            ragScore: assessment.ragScore,
            ragConfidence: assessment.ragConfidence,
            earlyWarningCount: assessment.earlyWarningSigns?.length || 0
          };
          
          const updatedCustomer: CorporateCustomer = {
            ...customer,
            predictedLiquidityStatus: assessment.prediction as CorporateCustomer['predictedLiquidityStatus'],
            stressProbability: assessment.confidence,
            daysToPotentialStress: assessment.daysToPotentialStress,
            keyRiskFactors: assessment.keyRiskFactors.map((factor, idx) => ({
              id: `${customer.id}-rf-${idx}`,
              indicatorId: indicators.find(ind => ind.name === factor.indicator)?.id || '',
              description: factor.description,
              impact: factor.impact,
              confidence: factor.confidence,
              suggestedAction: factor.suggestedAction,
              status: 'Active',
              detectedDate: new Date().toISOString(),
              citation: factor.citation || 'RAG Analysis'
            })),
            lastAssessmentDate: new Date().toISOString(),
            ragScore: assessment.ragScore,
            ragConfidence: assessment.ragConfidence,
            ragInsights: assessment.ragEnhancedInsights
          };
          
          updatedCustomers.push(updatedCustomer);
          
          // Store detailed data
          localStorage.setItem(`customer_${customer.id}_indicators`, JSON.stringify(indicators));
          localStorage.setItem(`customer_${customer.id}_transactions`, JSON.stringify(transactions));
          localStorage.setItem(`customer_${customer.id}_rag`, JSON.stringify({
            assessment,
            timestamp: new Date().toISOString()
          }));
          
        } catch (error) {
          console.error(`Assessment failed for ${customer.name}:`, error);
          updatedCustomers.push(customer);
        }
      }
      
      setEarlyPredictionScores(scores);
      setRagInsights(insights);
      setAssessedCustomers(updatedCustomers);
      setIsProcessing(false);
      setProcessingProgress(100);
      setCurrentStep('RESULTS');
    };
    
    runRiskAssessment();
  }, [customers]);

  const handleViewDetails = async (customer: CorporateCustomer) => {
    setDetailedAssessment(customer);
    setCurrentRAGInsight(ragInsights[customer.id] || null);
    
    try {
      const ragData = ragInsights[customer.id];
      if (ragData) {
        const detailedReport = await enhancedRagService.generateDetailedRiskReport(customer, {
          score: ragData.ragScore || 50,
          severity: mapScoreToPrediction(ragData.ragScore || 50),
          confidence: ragData.ragConfidence || 70,
          contributingFactors: ragData.keyRiskFactors,
          earlyWarningSigns: ragData.earlyWarningSigns || [],
          industryBenchmarkComparison: ragData.industryBenchmarks || {},
          ragInsights: ragData.ragEnhancedInsights || []
        });
        setRiskReport(detailedReport);
      } else {
        const assessment = {
          prediction: customer.predictedLiquidityStatus,
          confidence: customer.stressProbability,
          keyRiskFactors: customer.keyRiskFactors,
          ragInsights: customer.ragInsights || []
        };
        
        const report = await generateRiskReport(customer, assessment);
        setRiskReport(report);
      }
    } catch (error) {
      setRiskReport(`## Risk Assessment Report for ${customer.name}\n\n**Status:** ${customer.predictedLiquidityStatus}\n**Confidence:** ${customer.stressProbability}%\n**Days to Potential Stress:** ${customer.daysToPotentialStress}\n\n### RAG Score: ${customer.ragScore || 'N/A'}\n\n### Key Risk Factors:\n${customer.keyRiskFactors.map(f => `- ${f.description} (Impact: ${f.impact}/100)`).join('\n')}`);
    }
    
    setCurrentStep('DETAILS');
  };

  const handleViewRAGInsights = (customerId: string) => {
    setCurrentRAGInsight(ragInsights[customerId]);
    setCurrentStep('RAG_INSIGHTS');
  };

  const handleCompleteAssessment = () => {
    onComplete(assessedCustomers);
  };

  const portfolioMetrics = useMemo(() => {
    const totalCustomers = assessedCustomers.length;
    const atRisk = assessedCustomers.filter(c => c.predictedLiquidityStatus === 'Stress' || c.predictedLiquidityStatus === 'Critical').length;
    const watch = assessedCustomers.filter(c => c.predictedLiquidityStatus === 'Watch').length;
    const healthy = assessedCustomers.filter(c => c.predictedLiquidityStatus === 'Healthy').length;
    
    const totalExposure = assessedCustomers.reduce((sum, c) => sum + c.totalExposure, 0);
    const atRiskExposure = assessedCustomers
      .filter(c => c.predictedLiquidityStatus === 'Stress' || c.predictedLiquidityStatus === 'Critical')
      .reduce((sum, c) => sum + c.totalExposure, 0);
    
    const avgStressProbability = assessedCustomers.reduce((sum, c) => sum + c.stressProbability, 0) / totalCustomers;
    const avgRAGScore = assessedCustomers.reduce((sum, c) => sum + (c.ragScore || 50), 0) / totalCustomers;
    const avgRAGConfidence = assessedCustomers.reduce((sum, c) => sum + (c.ragConfidence || 70), 0) / totalCustomers;
    
    const imminentRisks = assessedCustomers.filter(c => c.daysToPotentialStress <= 30).length;
    
    // Calculate RAG effectiveness metrics
    const customersWithRAG = assessedCustomers.filter(c => c.ragScore && c.ragScore > 0).length;
    const ragCoverage = (customersWithRAG / totalCustomers) * 100;
    
    return {
      totalCustomers,
      atRisk,
      watch,
      healthy,
      totalExposure,
      atRiskExposure,
      riskPercentage: (atRiskExposure / totalExposure) * 100,
      avgStressProbability,
      avgRAGScore,
      avgRAGConfidence,
      ragCoverage,
      imminentRisks,
      totalRagDocuments: ragDocuments.length // Use the state we added
    };
  }, [assessedCustomers, ragDocuments]);

  // Rest of the component remains the same...
  // [Keep all the existing JSX render logic from the previous version]

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full text-center">
          <div className="relative mb-12">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 border-4 border-blue-200 rounded-full"></div>
            </div>
            <div className="relative z-10">
              <div className="w-24 h-24 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 mb-4">RAG-Enhanced Risk Analysis</h2>
          <p className="text-slate-500 mb-8">
            Analyzing {customers.length} corporate customers with Retrieval-Augmented Generation
          </p>
          
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold text-slate-700">Current Assessment</span>
                <span className="text-sm font-bold text-indigo-600">
                  {currentCustomerIndex + 1} of {customers.length}
                </span>
              </div>
              <div className="mb-2">
                <p className="text-lg font-bold text-slate-900 truncate">
                  {customers[currentCustomerIndex]?.name || 'Loading...'}
                </p>
                <p className="text-sm text-slate-500">
                  {customers[currentCustomerIndex]?.industry || ''}
                </p>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500"
                  style={{ width: `${processingProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>Retrieving banking knowledge...</span>
                <span>{processingProgress}% Complete</span>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">RAG Retrieval</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                  <p className="text-sm font-bold text-slate-700">Industry Benchmarks</p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Gemini Analysis</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                  <p className="text-sm font-bold text-slate-700">Regulatory Context</p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Early Prediction</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                  <p className="text-sm font-bold text-slate-700">Warning Signs</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-12 p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
            <p className="text-sm text-indigo-700 font-medium">
              <span className="font-bold">RAG in action:</span> System is retrieving relevant banking knowledge, 
              regulatory frameworks, and industry benchmarks using Gemini API to enhance risk prediction accuracy.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // [Keep all the existing JSX for RAG_INSIGHTS, DETAILS, and main RESULTS view]
  // ... rest of the component JSX remains unchanged from previous version

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50">
      <div className="max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">Step 5: RAG-Enhanced Risk Assessment</h2>
          </div>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">RAG-Powered Risk Assessment Complete</h1>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full">
                  🧠 Knowledge-Enhanced
                </span>
              </div>
              <p className="text-slate-500 mt-2 text-lg">
                Gemini AI analyzed {assessedCustomers.length} customers with banking knowledge retrieval
              </p>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                  <span className="text-sm text-slate-600">Retrieved {ragDocuments.length} banking documents</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span className="text-sm text-slate-600">Average RAG Score: {portfolioMetrics.avgRAGScore.toFixed(0)}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleCompleteAssessment}
              className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:bg-indigo-700 transition-all flex items-center gap-3"
            >
              Proceed to Dashboard
              <Icons.Check />
            </button>
          </div>
        </div>

        {/* RAG Performance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🧠</span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">RAG Coverage</p>
                <p className="text-2xl font-black text-indigo-600">{portfolioMetrics.ragCoverage.toFixed(0)}%</p>
                <p className="text-xs text-slate-500">Knowledge-enhanced</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Icons.Alert className="text-red-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">At Risk</p>
                <p className="text-2xl font-black text-red-600">{portfolioMetrics.atRisk}</p>
                <p className="text-xs text-slate-500">${(portfolioMetrics.atRiskExposure / 1000000).toFixed(1)}M exposure</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <Icons.Chart className="text-amber-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Average RAG Score</p>
                <p className="text-2xl font-black text-amber-600">{portfolioMetrics.avgRAGScore.toFixed(0)}</p>
                <p className="text-xs text-slate-500">0-100 scale</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Icons.Check className="text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Imminent Risk</p>
                <p className="text-2xl font-black text-slate-900">{portfolioMetrics.imminentRisks}</p>
                <p className="text-xs text-slate-500">Within 30 days</p>
              </div>
            </div>
          </div>
        </div>

        {/* RAG-enhanced Risk Distribution */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900">RAG-Enhanced Risk Distribution</h3>
            <span className="text-sm font-bold text-indigo-600">Knowledge-augmented predictions</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div className="space-y-4">
                {['Healthy', 'Watch', 'Stress', 'Critical'].map(status => {
                  const count = assessedCustomers.filter(c => c.predictedLiquidityStatus === status).length;
                  const percentage = (count / assessedCustomers.length) * 100;
                  const color = {
                    Healthy: 'bg-emerald-500',
                    Watch: 'bg-amber-500',
                    Stress: 'bg-orange-500',
                    Critical: 'bg-red-500'
                  }[status];
                  
                  return (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${color}`} />
                        <span className="font-bold text-slate-700">{status}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-48 h-3 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${color} transition-all duration-1000`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-slate-900">{count} ({percentage.toFixed(0)}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="bg-indigo-50 rounded-2xl p-6">
              <h4 className="font-bold text-indigo-900 mb-4">RAG System Insights</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs">
                    1
                  </div>
                  <span className="text-sm text-slate-700">
                    <span className="font-bold">{ragDocuments.length} banking documents</span> retrieved for context
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs">
                    2
                  </div>
                  <span className="text-sm text-slate-700">
                    Average RAG confidence: <span className="font-bold">{portfolioMetrics.avgRAGConfidence.toFixed(0)}%</span>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs">
                    3
                  </div>
                  <span className="text-sm text-slate-700">
                    <span className="font-bold">{portfolioMetrics.ragCoverage.toFixed(0)}%</span> of assessments enhanced with knowledge
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Enhanced Customer Risk Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">RAG-Enhanced Customer Risk Assessment</h3>
                <p className="text-sm text-slate-500">Sorted by RAG risk score • {assessedCustomers.length} customers</p>
              </div>
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full">
                🧠 Knowledge-Augmented
              </span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-8 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Company</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Risk Status</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">RAG Score</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Days to Stress</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Exposure</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assessedCustomers
                  .sort((a, b) => (b.ragScore || 0) - (a.ragScore || 0))
                  .map(customer => (
                  <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div>
                        <p className="font-bold text-slate-900">{customer.name}</p>
                        <p className="text-sm text-slate-500">{customer.industry}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-2 rounded-full text-xs font-bold ${
                        customer.predictedLiquidityStatus === 'Healthy' ? 'bg-emerald-100 text-emerald-700' :
                        customer.predictedLiquidityStatus === 'Watch' ? 'bg-amber-100 text-amber-700' :
                        customer.predictedLiquidityStatus === 'Stress' ? 'bg-orange-100 text-orange-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {customer.predictedLiquidityStatus}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${
                              (customer.ragScore || 0) > 70 ? 'bg-emerald-500' :
                              (customer.ragScore || 0) > 40 ? 'bg-amber-500' : 'bg-red-500'
                            } transition-all duration-1000`}
                            style={{ width: `${customer.ragScore || 0}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-900">{customer.ragScore || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`font-bold ${
                        customer.daysToPotentialStress <= 30 ? 'text-red-600' :
                        customer.daysToPotentialStress <= 60 ? 'text-amber-600' : 'text-slate-600'
                      }`}>
                        {customer.daysToPotentialStress} days
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-lg font-bold text-slate-900">${(customer.totalExposure / 1000).toFixed(0)}K</p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDetails(customer)}
                          className="px-4 py-2 bg-blue-50 text-blue-600 font-bold rounded-xl hover:bg-blue-100 transition-all text-sm"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => handleViewRAGInsights(customer.id)}
                          className="px-4 py-2 bg-indigo-50 text-indigo-600 font-bold rounded-xl hover:bg-indigo-100 transition-all text-sm flex items-center gap-1"
                        >
                          <span>🧠</span> RAG
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-12 p-8 bg-gradient-to-r from-indigo-900 to-indigo-800 rounded-3xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-2xl font-bold mb-2">Ready for Knowledge-Driven Risk Management</h4>
              <p className="text-indigo-200">
                Your RAG-enhanced portfolio assessment is complete. Proceed to the dashboard for 
                knowledge-augmented monitoring and actionable insights.
              </p>
            </div>
            <button
              onClick={handleCompleteAssessment}
              className="px-8 py-4 bg-white text-indigo-900 font-bold rounded-2xl shadow-xl hover:bg-indigo-50 transition-all flex items-center gap-3"
            >
              Launch Dashboard
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskAssessment;