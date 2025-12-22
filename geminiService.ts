import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const predictLiquidityStress = async (customerData: any, transactionHistory: any[], financialIndicators: any[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are a senior banking liquidity risk analyst at a commercial bank. Analyze this corporate customer's data and predict if they will face cash flow stress or liquidity shortfall in the next 60-90 days.

CUSTOMER PROFILE:
- Name: ${customerData.name}
- Industry: ${customerData.industry}
- Company Size: ${customerData.size}
- Relationship Duration: ${customerData.relationshipStartDate}

FINANCIAL INDICATORS:
${financialIndicators.map(ind => `  • ${ind.name}: ${ind.currentValue} ${ind.unit} (Trend: ${ind.trend})`).join('\n')}

TRANSACTION PATTERNS (Last 90 days):
${transactionHistory.slice(0, 10).map(t => `  • ${t.date}: ${t.type} ${t.amount} for ${t.category} ${t.isDelayed ? `(DELAYED by ${t.delayDays} days)` : ''}`).join('\n')}

KEY RISK CONSIDERATIONS:
1. Payment delays and receivables aging
2. Customer/supplier concentration risk
3. Seasonality patterns in the industry
4. Operational expense trends
5. Debt service coverage

Provide a comprehensive liquidity risk assessment with 60-90 day forward-looking prediction.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          prediction: { 
            type: Type.STRING, 
            description: "Predicted liquidity status for next 60-90 days: Healthy, Watch, Stress, Critical" 
          },
          confidence: { 
            type: Type.NUMBER, 
            description: "Confidence score from 0-100" 
          },
          daysToPotentialStress: { 
            type: Type.NUMBER, 
            description: "Estimated days until potential liquidity stress (0-90)" 
          },
          keyRiskFactors: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT,
              properties: {
                indicator: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.NUMBER },
                confidence: { type: Type.NUMBER },
                suggestedAction: { type: Type.STRING }
              }
            }
          },
          primaryConcerns: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          recommendedActions: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          cashFlowProjection: {
            type: Type.OBJECT,
            properties: {
              next30Days: { type: Type.STRING },
              next60Days: { type: Type.STRING },
              next90Days: { type: Type.STRING }
            }
          }
        },
        required: ["prediction", "confidence", "daysToPotentialStress", "keyRiskFactors"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const analyzeTransactionPatterns = async (transactions: any[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these business transaction patterns for liquidity risk signals:

Transactions: ${JSON.stringify(transactions.slice(0, 50))}

Look for:
1. Payment delay patterns (receivables/payables)
2. Cash flow seasonality
3. Unusual or large transactions
4. Counterparty concentration
5. Recurring payment commitments

Provide insights on cash flow predictability and risk indicators.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          averagePaymentDelayDays: { type: Type.NUMBER },
          cashFlowVolatility: { type: Type.STRING },
          topCounterparties: { type: Type.ARRAY, items: { type: Type.STRING } },
          seasonalityPattern: { type: Type.STRING },
          redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateRiskReport = async (customerData: any, assessment: any) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a professional liquidity risk assessment report for a bank's relationship manager.

Customer: ${customerData.name}
Assessment Date: ${new Date().toISOString().split('T')[0]}
Predicted Status: ${assessment.prediction}
Confidence: ${assessment.confidence}%

Key Findings: ${JSON.stringify(assessment.keyRiskFactors)}

Generate a concise executive summary and detailed analysis for bank internal use.`,
    config: {
      temperature: 0.7,
      topP: 0.8,
    }
  });
  return response.text;
};