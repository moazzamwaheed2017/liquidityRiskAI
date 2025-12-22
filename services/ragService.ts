import { GoogleGenAI } from "@google/genai";
import { BankingKnowledgeDocument, BANKING_KNOWLEDGE_BASE } from './bankingKnowledgeBase';
import { CorporateCustomer, FinancialIndicator } from '../types';

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export class RAGService {
  private knowledgeBase: BankingKnowledgeDocument[];

  constructor() {
    this.knowledgeBase = BANKING_KNOWLEDGE_BASE;
  }

  // Use Gemini for semantic search
  async retrieveRelevantDocumentsWithGemini(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    topK: number = 5
  ): Promise<{ documents: BankingKnowledgeDocument[], scores: number[], reasoning: string }> {
    try {
      const query = `
        Find relevant banking knowledge for:
        Industry: ${customer.industry}
        Company Size: ${customer.size}
        Risk Indicators: ${indicators.map(i => `${i.name}: ${i.currentValue}`).join(', ')}
        
        Return the most relevant documents from the knowledge base.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [
          {
            role: 'user',
            parts: [{
              text: `
                KNOWLEDGE BASE:
                ${JSON.stringify(this.knowledgeBase, null, 2)}
                
                QUERY: ${query}
                
                Task: Find top ${topK} most relevant documents and explain why they are relevant.
                Format response as JSON with: documents, scores (0-1), and reasoning.
              `
            }]
          }
        ],
        config: {
          responseMimeType: "application/json",
        }
      });

      const result = JSON.parse(response.text);
      return result;
    } catch (error) {
      console.error('Gemini retrieval failed:', error);
      // Fallback to simple keyword matching
      return this.simpleRetrieval(customer, indicators, topK);
    }
  }

  // Simple fallback retrieval
  private simpleRetrieval(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    topK: number
  ): { documents: BankingKnowledgeDocument[], scores: number[], reasoning: string } {
    const relevantDocs = this.knowledgeBase
      .filter(doc => {
        const text = `${doc.title} ${doc.content} ${doc.industry || ''}`.toLowerCase();
        const query = `${customer.industry} ${customer.size}`.toLowerCase();
        return text.includes(customer.industry.toLowerCase().split('/')[0]) ||
               indicators.some(ind => text.includes(ind.name.toLowerCase()));
      })
      .slice(0, topK);
    
    return {
      documents: relevantDocs,
      scores: relevantDocs.map(() => 0.8),
      reasoning: 'Simple keyword matching fallback'
    };
  }

  // Generate RAG-enhanced assessment using Gemini
  async generateRAGAssessment(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    transactions: any[]
  ): Promise<{
    prediction: string;
    confidence: number;
    daysToPotentialStress: number;
    keyRiskFactors: any[];
    ragInsights: string[];
    citations: string[];
  }> {
    try {
      // Retrieve relevant documents
      const { documents } = await this.retrieveRelevantDocumentsWithGemini(customer, indicators);
      
      // Prepare context for Gemini
      const context = documents.map(doc => 
        `[Source: ${doc.source}] ${doc.title}: ${doc.content}`
      ).join('\n\n');
      
      const prompt = `
        # LIQUIDITY RISK ASSESSMENT WITH RAG
        
        ## CONTEXT DOCUMENTS:
        ${context}
        
        ## CUSTOMER DATA:
        - Name: ${customer.name}
        - Industry: ${customer.industry}
        - Size: ${customer.size}
        - Total Exposure: $${customer.totalExposure}
        - Risk Rating: ${customer.riskRating}
        
        ## FINANCIAL INDICATORS:
        ${indicators.map(ind => 
          `- ${ind.name}: ${ind.currentValue} ${ind.unit} (Trend: ${ind.trend}, Severity: ${ind.severity})`
        ).join('\n')}
        
        ## TRANSACTION PATTERNS:
        - Total: ${transactions.length}
        - Avg Delay: ${transactions.filter(t => t.isDelayed).length > 0 ? 
          transactions.filter(t => t.isDelayed).reduce((acc, t) => acc + t.delayDays, 0) / 
          transactions.filter(t => t.isDelayed).length : 0} days
        
        ## INSTRUCTIONS:
        1. Compare indicators against industry benchmarks from context
        2. Identify early warning signs
        3. Predict liquidity stress probability (0-100%)
        4. Estimate days to potential stress (30-120 days)
        5. Provide 3-5 key risk factors with citations
        6. List specific early prediction insights
        
        Respond in JSON format.
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: 'object',
            properties: {
              prediction: { 
                type: 'string', 
                description: 'Predicted status: Healthy, Watch, Stress, Critical' 
              },
              confidence: { 
                type: 'number', 
                description: 'Confidence score 0-100%' 
              },
              daysToPotentialStress: { 
                type: 'number', 
                description: 'Estimated days until stress 30-120' 
              },
              keyRiskFactors: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    indicator: { type: 'string' },
                    description: { type: 'string' },
                    impact: { type: 'number' },
                    confidence: { type: 'number' },
                    suggestedAction: { type: 'string' },
                    citation: { type: 'string' }
                  }
                }
              },
              ragInsights: {
                type: 'array',
                items: { type: 'string' }
              },
              citations: {
                type: 'array',
                items: { type: 'string' }
              }
            }
          }
        }
      });
      
      const assessment = JSON.parse(response.text);
      return assessment;
      
    } catch (error) {
      console.error('Gemini RAG assessment failed:', error);
      // Fallback
      return {
        prediction: 'Watch',
        confidence: 75,
        daysToPotentialStress: 60,
        keyRiskFactors: [],
        ragInsights: ['Fallback mode - using basic assessment'],
        citations: []
      };
    }
  }

  // Generate early warning score using Gemini
  async generateEarlyWarningScore(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[]
  ): Promise<{
    score: number;
    category: 'Low' | 'Medium' | 'High' | 'Critical';
    earlySigns: string[];
    recommendations: string[];
    timeline: string;
  }> {
    try {
      const { documents } = await this.retrieveRelevantDocumentsWithGemini(customer, indicators, 3);
      
      const prompt = `
        ## EARLY WARNING SCORING
        
        Customer: ${customer.industry} company, ${customer.size}
        
        Indicators:
        ${indicators.map(i => `${i.name}: ${i.currentValue} ${i.unit}`).join('\n')}
        
        Relevant Knowledge:
        ${documents.map(d => `- ${d.title}: ${d.content}`).join('\n')}
        
        Calculate an early warning score (0-100) where:
        - 80-100: Low risk
        - 60-79: Medium risk  
        - 40-59: High risk
        - 0-39: Critical risk
        
        Consider:
        1. Deviation from industry benchmarks
        2. Trend analysis
        3. Regulatory compliance
        4. Historical case studies
        
        Respond with JSON.
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              category: { type: 'string' },
              earlySigns: { type: 'array', items: { type: 'string' } },
              recommendations: { type: 'array', items: { type: 'string' } },
              timeline: { type: 'string' }
            }
          }
        }
      });
      
      return JSON.parse(response.text);
      
    } catch (error) {
      console.error('Early warning scoring failed:', error);
      return {
        score: 70,
        category: 'Medium',
        earlySigns: ['Assessment in fallback mode'],
        recommendations: ['Review manually'],
        timeline: '30-60 days'
      };
    }
  }
}

export const ragService = new RAGService();