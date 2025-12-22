import { GoogleGenAI } from "@google/genai";
import { ragService } from "./ragService";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export const predictLiquidityStress = async (
  customerData: any, 
  transactionHistory: any[], 
  financialIndicators: any[]
) => {
  // First, get RAG context
  const ragContext = await ragService.generateRAGAssessment(
    customerData,
    financialIndicators,
    transactionHistory
  );
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: `
      You are a senior banking analyst using RAG-enhanced insights.
      
      RAG CONTEXT:
      ${JSON.stringify(ragContext, null, 2)}
      
      CUSTOMER DETAILS:
      ${JSON.stringify(customerData, null, 2)}
      
      Provide enhanced risk assessment incorporating RAG insights.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: 'object',
        properties: {
          prediction: { type: 'string' },
          confidence: { type: 'number' },
          daysToPotentialStress: { type: 'number' },
          keyRiskFactors: { type: 'array', items: { type: 'object' } },
          ragEnhancedInsights: { type: 'array', items: { type: 'string' } },
          citations: { type: 'array', items: { type: 'string' } }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

// ADD THIS FUNCTION IF MISSING
export const generateEarlyPredictionScore = async (
  customer: any,
  indicators: any[]
) => {
  try {
    // Use RAG service for early warning scoring
    const result = await ragService.generateEarlyWarningScore(customer, indicators);
    return result;
  } catch (error) {
    console.error('Early prediction scoring failed:', error);
    return {
      score: 70,
      category: 'Medium',
      earlySigns: ['Fallback assessment'],
      recommendations: ['Review manually'],
      timeline: '60-90 days',
      confidence: 75
    };
  }
};

export const generateRiskReport = async (customerData: any, assessment: any) => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: `
      Generate a professional RAG-enhanced risk report.
      
      Customer: ${customerData.name}
      RAG Assessment: ${JSON.stringify(assessment, null, 2)}
      
      Include:
      1. Executive Summary with RAG insights
      2. Industry Benchmark Comparison
      3. Early Warning Signs
      4. Recommended Actions with citations
      5. Monitoring Timeline
    `,
    config: {
      temperature: 0.7,
    }
  });
  return response.text;
};

// ADD THIS FUNCTION IF YOU NEED analyzeTransactionPatterns
export const analyzeTransactionPatterns = async (
  customer: any,
  transactions: any[]
) => {
  try {
    // Simple transaction pattern analysis
    const delayedCount = transactions.filter(t => t.isDelayed).length;
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    const inflowAmount = transactions.filter(t => t.type === 'Inflow').reduce((sum, t) => sum + t.amount, 0);
    const outflowAmount = transactions.filter(t => t.type === 'Outflow').reduce((sum, t) => sum + t.amount, 0);
    
    return {
      totalTransactions: transactions.length,
      delayedPercentage: (delayedCount / transactions.length) * 100,
      netCashFlow: inflowAmount - outflowAmount,
      cashFlowHealth: inflowAmount > outflowAmount ? 'Positive' : 'Negative',
      avgTransactionAmount: totalAmount / transactions.length
    };
  } catch (error) {
    console.error('Transaction pattern analysis failed:', error);
    return null;
  }
};