export interface RiskThresholds {
  dsoWarning: number;        // Days Sales Outstanding
  dsoCritical: number;
  quickRatioWarning: number;
  quickRatioCritical: number;
  currentRatioWarning: number;
  currentRatioCritical: number;
  cashConversionCycleWarning: number;
  cashConversionCycleCritical: number;
  burnRateWarning: number;    // Monthly burn rate as percentage of revenue
  burnRateCritical: number;
  customerConcentrationWarning: number; // % from top 3 customers
  customerConcentrationCritical: number;
  paymentDelayWarning: number; // Average days delayed
  paymentDelayCritical: number;
  cashRunwayWarning: number;   // Days of cash remaining
  cashRunwayCritical: number;
}

export const INDUSTRY_RISK_THRESHOLDS: Record<string, RiskThresholds> = {
  'Technology/SaaS': {
    dsoWarning: 45,
    dsoCritical: 60,
    quickRatioWarning: 1.2,
    quickRatioCritical: 1.0,
    currentRatioWarning: 1.5,
    currentRatioCritical: 1.2,
    cashConversionCycleWarning: 60,
    cashConversionCycleCritical: 90,
    burnRateWarning: 0.15,
    burnRateCritical: 0.25,
    customerConcentrationWarning: 40,
    customerConcentrationCritical: 60,
    paymentDelayWarning: 15,
    paymentDelayCritical: 30,
    cashRunwayWarning: 180,
    cashRunwayCritical: 90
  },
  'Manufacturing': {
    dsoWarning: 60,
    dsoCritical: 90,
    quickRatioWarning: 1.0,
    quickRatioCritical: 0.8,
    currentRatioWarning: 1.2,
    currentRatioCritical: 1.0,
    cashConversionCycleWarning: 90,
    cashConversionCycleCritical: 120,
    burnRateWarning: 0.10,
    burnRateCritical: 0.20,
    customerConcentrationWarning: 30,
    customerConcentrationCritical: 50,
    paymentDelayWarning: 30,
    paymentDelayCritical: 60,
    cashRunwayWarning: 120,
    cashRunwayCritical: 60
  },
  'Retail/E-commerce': {
    dsoWarning: 30,
    dsoCritical: 45,
    quickRatioWarning: 1.0,
    quickRatioCritical: 0.8,
    currentRatioWarning: 1.5,
    currentRatioCritical: 1.2,
    cashConversionCycleWarning: 45,
    cashConversionCycleCritical: 60,
    burnRateWarning: 0.20,
    burnRateCritical: 0.35,
    customerConcentrationWarning: 35,
    customerConcentrationCritical: 50,
    paymentDelayWarning: 10,
    paymentDelayCritical: 20,
    cashRunwayWarning: 90,
    cashRunwayCritical: 45
  },
  'Healthcare': {
    dsoWarning: 60,
    dsoCritical: 90,
    quickRatioWarning: 1.2,
    quickRatioCritical: 1.0,
    currentRatioWarning: 1.5,
    currentRatioCritical: 1.2,
    cashConversionCycleWarning: 75,
    cashConversionCycleCritical: 105,
    burnRateWarning: 0.12,
    burnRateCritical: 0.22,
    customerConcentrationWarning: 45,
    customerConcentrationCritical: 65,
    paymentDelayWarning: 45,
    paymentDelayCritical: 75,
    cashRunwayWarning: 150,
    cashRunwayCritical: 90
  },
  'Construction': {
    dsoWarning: 75,
    dsoCritical: 105,
    quickRatioWarning: 1.0,
    quickRatioCritical: 0.8,
    currentRatioWarning: 1.3,
    currentRatioCritical: 1.1,
    cashConversionCycleWarning: 105,
    cashConversionCycleCritical: 135,
    burnRateWarning: 0.15,
    burnRateCritical: 0.25,
    customerConcentrationWarning: 50,
    customerConcentrationCritical: 70,
    paymentDelayWarning: 45,
    paymentDelayCritical: 75,
    cashRunwayWarning: 120,
    cashRunwayCritical: 60
  },
  'Professional Services': {
    dsoWarning: 45,
    dsoCritical: 60,
    quickRatioWarning: 1.5,
    quickRatioCritical: 1.2,
    currentRatioWarning: 2.0,
    currentRatioCritical: 1.5,
    cashConversionCycleWarning: 30,
    cashConversionCycleCritical: 45,
    burnRateWarning: 0.10,
    burnRateCritical: 0.20,
    customerConcentrationWarning: 40,
    customerConcentrationCritical: 60,
    paymentDelayWarning: 20,
    paymentDelayCritical: 35,
    cashRunwayWarning: 180,
    cashRunwayCritical: 90
  },
  'Default': {
    dsoWarning: 45,
    dsoCritical: 60,
    quickRatioWarning: 1.2,
    quickRatioCritical: 1.0,
    currentRatioWarning: 1.5,
    currentRatioCritical: 1.2,
    cashConversionCycleWarning: 60,
    cashConversionCycleCritical: 90,
    burnRateWarning: 0.15,
    burnRateCritical: 0.25,
    customerConcentrationWarning: 40,
    customerConcentrationCritical: 60,
    paymentDelayWarning: 30,
    paymentDelayCritical: 45,
    cashRunwayWarning: 120,
    cashRunwayCritical: 60
  }
};

export const getIndustryThresholds = (industry: string): RiskThresholds => {
  return INDUSTRY_RISK_THRESHOLDS[industry] || INDUSTRY_RISK_THRESHOLDS.Default;
};

export const calculateRiskScore = (
  metrics: Record<string, number>,
  industry: string
): { score: number; level: 'Low' | 'Medium' | 'High' | 'Critical'; breakdown: any[] } => {
  const thresholds = getIndustryThresholds(industry);
  let totalScore = 0;
  const breakdown: any[] = [];
  
  // DSO scoring
  if (metrics.dso !== undefined) {
    const dsoScore = metrics.dso > thresholds.dsoCritical ? 25 : 
                    metrics.dso > thresholds.dsoWarning ? 15 : 0;
    totalScore += dsoScore;
    breakdown.push({
      metric: 'Days Sales Outstanding',
      value: metrics.dso,
      threshold: thresholds.dsoWarning,
      score: dsoScore,
      status: dsoScore > 20 ? 'Critical' : dsoScore > 10 ? 'Warning' : 'Healthy'
    });
  }
  
  // Quick Ratio scoring
  if (metrics.quickRatio !== undefined) {
    const quickRatioScore = metrics.quickRatio < thresholds.quickRatioCritical ? 20 : 
                           metrics.quickRatio < thresholds.quickRatioWarning ? 10 : 0;
    totalScore += quickRatioScore;
    breakdown.push({
      metric: 'Quick Ratio',
      value: metrics.quickRatio,
      threshold: thresholds.quickRatioWarning,
      score: quickRatioScore,
      status: quickRatioScore > 15 ? 'Critical' : quickRatioScore > 5 ? 'Warning' : 'Healthy'
    });
  }
  
  // Customer Concentration scoring
  if (metrics.customerConcentration !== undefined) {
    const concentrationScore = metrics.customerConcentration > thresholds.customerConcentrationCritical ? 20 : 
                              metrics.customerConcentration > thresholds.customerConcentrationWarning ? 10 : 0;
    totalScore += concentrationScore;
    breakdown.push({
      metric: 'Customer Concentration',
      value: metrics.customerConcentration,
      threshold: thresholds.customerConcentrationWarning,
      score: concentrationScore,
      status: concentrationScore > 15 ? 'Critical' : concentrationScore > 5 ? 'Warning' : 'Healthy'
    });
  }
  
  // Cash Runway scoring
  if (metrics.cashRunway !== undefined) {
    const runwayScore = metrics.cashRunway < thresholds.cashRunwayCritical ? 25 : 
                       metrics.cashRunway < thresholds.cashRunwayWarning ? 15 : 0;
    totalScore += runwayScore;
    breakdown.push({
      metric: 'Cash Runway',
      value: metrics.cashRunway,
      threshold: thresholds.cashRunwayWarning,
      score: runwayScore,
      status: runwayScore > 20 ? 'Critical' : runwayScore > 10 ? 'Warning' : 'Healthy'
    });
  }
  
  // Payment Delay scoring
  if (metrics.avgPaymentDelay !== undefined) {
    const delayScore = metrics.avgPaymentDelay > thresholds.paymentDelayCritical ? 20 : 
                      metrics.avgPaymentDelay > thresholds.paymentDelayWarning ? 10 : 0;
    totalScore += delayScore;
    breakdown.push({
      metric: 'Average Payment Delay',
      value: metrics.avgPaymentDelay,
      threshold: thresholds.paymentDelayWarning,
      score: delayScore,
      status: delayScore > 15 ? 'Critical' : delayScore > 5 ? 'Warning' : 'Healthy'
    });
  }
  
  // Determine risk level
  let level: 'Low' | 'Medium' | 'High' | 'Critical' = 'Low';
  if (totalScore >= 60) {
    level = 'Critical';
  } else if (totalScore >= 40) {
    level = 'High';
  } else if (totalScore >= 20) {
    level = 'Medium';
  }
  
  return {
    score: Math.min(100, totalScore),
    level,
    breakdown
  };
};