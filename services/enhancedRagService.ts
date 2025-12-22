import { GoogleGenAI } from "@google/genai";
import { BankingKnowledgeDocument, BANKING_KNOWLEDGE_BASE, INDUSTRY_RISK_WEIGHTS, calculateRiskSeverity } from './bankingKnowledgeBase';
import { CorporateCustomer, FinancialIndicator } from '../types';

// Mock vector embeddings for semantic search
interface DocumentEmbedding {
  documentId: string;
  embedding: number[];
  metadata: {
    industry?: string;
    riskFactor?: string;
    category: string;
  };
}

export class EnhancedRAGService {
  private knowledgeBase: BankingKnowledgeDocument[];
  private documentEmbeddings: DocumentEmbedding[] = [];
  private ai: GoogleGenAI | null;

  constructor(apiKey?: string) {
    this.knowledgeBase = BANKING_KNOWLEDGE_BASE;
    this.ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
    this.initializeEmbeddings();
  }

  private initializeEmbeddings() {
    // Create simple TF-IDF like embeddings for each document
    this.knowledgeBase.forEach(doc => {
      const embedding = this.createSimpleEmbedding(doc);
      this.documentEmbeddings.push({
        documentId: doc.id,
        embedding,
        metadata: {
          industry: doc.industry,
          riskFactor: doc.riskFactor,
          category: doc.category
        }
      });
    });
  }

  private createSimpleEmbedding(doc: BankingKnowledgeDocument): number[] {
    // Simple embedding based on document features
    const embedding = new Array(10).fill(0);
    
    // Industry encoding
    const industries = ['Technology/SaaS', 'Manufacturing', 'Retail/E-commerce', 'Healthcare', 'Construction', 'Professional Services'];
    const industryIndex = industries.indexOf(doc.industry || '');
    if (industryIndex >= 0) {
      embedding[0] = (industryIndex + 1) / industries.length;
    }
    
    // Category encoding
    const categories = ['Regulatory', 'Industry', 'Best Practices', 'Economic Indicators', 'Case Studies', 'Risk Patterns'];
    const categoryIndex = categories.indexOf(doc.category);
    embedding[1] = (categoryIndex + 1) / categories.length;
    
    // Risk factor presence
    const hasRiskFactor = doc.riskFactor ? 1 : 0;
    embedding[2] = hasRiskFactor;
    
    // Content length normalization
    embedding[3] = Math.min(doc.content.length / 1000, 1);
    
    // Source credibility (simplified)
    const credibleSources = ['Basel Committee', 'Federal Reserve', 'International Financial Reporting'];
    const isCredible = credibleSources.some(source => doc.source.includes(source)) ? 1 : 0;
    embedding[4] = isCredible;
    
    return embedding;
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * (vecB[i] || 0), 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    
    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
  }

  async retrieveRelevantDocuments(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    topK: number = 5
  ): Promise<{ documents: BankingKnowledgeDocument[], scores: number[], reasoning: string }> {
    try {
      // Create query embedding
      const queryEmbedding = this.createQueryEmbedding(customer, indicators);
      
      // Calculate similarities
      const similarities = this.documentEmbeddings.map(doc => ({
        documentId: doc.documentId,
        score: this.cosineSimilarity(queryEmbedding, doc.embedding),
        metadata: doc.metadata
      }));
      
      // Sort by similarity and filter
      const relevantDocs = similarities
        .sort((a, b) => b.score - a.score)
        .slice(0, topK)
        .filter(item => item.score > 0.3); // Threshold for relevance
      
      // Get full documents
      const documents = relevantDocs
        .map(item => this.knowledgeBase.find(doc => doc.id === item.documentId))
        .filter((doc): doc is BankingKnowledgeDocument => doc !== undefined);
      
      const scores = relevantDocs.map(item => item.score);
      
      // Generate reasoning
      const reasoning = this.generateRetrievalReasoning(customer, indicators, documents);
      
      return { documents, scores, reasoning };
      
    } catch (error) {
      console.error('Document retrieval failed:', error);
      return this.fallbackRetrieval(customer, indicators, topK);
    }
  }

  private createQueryEmbedding(customer: CorporateCustomer, indicators: FinancialIndicator[]): number[] {
    const embedding = new Array(10).fill(0);
    
    // Industry encoding
    const industries = ['Technology/SaaS', 'Manufacturing', 'Retail/E-commerce', 'Healthcare', 'Construction', 'Professional Services'];
    const industryIndex = industries.indexOf(customer.industry);
    if (industryIndex >= 0) {
      embedding[0] = (industryIndex + 1) / industries.length;
    }
    
    // Risk indicators presence
    const hasHighRisk = indicators.some(ind => ind.severity === 'High' || ind.severity === 'Critical');
    embedding[1] = hasHighRisk ? 1 : 0;
    
    // Customer size encoding
    const sizes = ['Micro', 'Small', 'Medium', 'Large', 'Enterprise'];
    const sizeIndex = sizes.findIndex(size => customer.size.includes(size));
    if (sizeIndex >= 0) {
      embedding[2] = (sizeIndex + 1) / sizes.length;
    }
    
    // Current risk rating
    const riskRatings = ['Low', 'Medium', 'High', 'Critical'];
    const riskIndex = riskRatings.indexOf(customer.riskRating);
    embedding[3] = (riskIndex + 1) / riskRatings.length;
    
    // Has transaction delays
    const hasDelays = indicators.some(ind => 
      ind.name.includes('Delay') || ind.name.includes('DSO') || ind.name.includes('Aging')
    );
    embedding[4] = hasDelays ? 1 : 0;
    
    return embedding;
  }

  private generateRetrievalReasoning(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    documents: BankingKnowledgeDocument[]
  ): string {
    const highRiskIndicators = indicators.filter(ind => ind.severity === 'High' || ind.severity === 'Critical');
    
    return `Retrieved ${documents.length} documents for ${customer.industry} company. 
            Primary risk factors: ${highRiskIndicators.map(ind => ind.name).join(', ')}.
            Focus areas: ${documents.map(doc => doc.category).filter((v, i, a) => a.indexOf(v) === i).join(', ')}`;
  }

  private fallbackRetrieval(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    topK: number
  ): { documents: BankingKnowledgeDocument[], scores: number[], reasoning: string } {
    const relevantDocs = this.knowledgeBase
      .filter(doc => {
        const matchesIndustry = !doc.industry || doc.industry === customer.industry;
        const matchesRisk = !doc.riskFactor || 
          indicators.some(ind => ind.name.toLowerCase().includes(doc.riskFactor!.toLowerCase()));
        return matchesIndustry || matchesRisk;
      })
      .slice(0, topK);
    
    return {
      documents: relevantDocs,
      scores: relevantDocs.map(() => 0.7),
      reasoning: 'Fallback retrieval based on industry and risk factor matching'
    };
  }

  async generateRAGRiskScore(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    transactions: any[]
  ): Promise<{
    score: number;
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    confidence: number;
    contributingFactors: Array<{
      factor: string;
      impact: number;
      evidence: string;
      recommendation: string;
    }>;
    earlyWarningSigns: string[];
    industryBenchmarkComparison: any;
    ragInsights: string[];
  }> {
    try {
      // Retrieve relevant knowledge
      const { documents } = await this.retrieveRelevantDocuments(customer, indicators, 5);
      
      // Calculate base score from indicators
      const baseScore = this.calculateBaseRiskScore(customer, indicators);
      
      // Adjust score based on knowledge context
      const adjustedScore = this.adjustScoreWithKnowledge(baseScore, documents, customer, indicators);
      
      // Generate insights
      const contributingFactors = this.identifyContributingFactors(customer, indicators, documents);
      const earlyWarningSigns = this.extractEarlyWarningSigns(documents, indicators);
      const industryBenchmark = this.compareToIndustryBenchmarks(customer, indicators);
      const ragInsights = this.generateRAGInsights(documents, customer, indicators);
      
      // Calculate confidence based on document relevance and completeness
      const confidence = this.calculateConfidenceScore(documents, indicators);
      
      return {
        score: Math.round(adjustedScore),
        severity: calculateRiskSeverity(adjustedScore),
        confidence: Math.round(confidence * 100),
        contributingFactors,
        earlyWarningSigns,
        industryBenchmarkComparison: industryBenchmark,
        ragInsights
      };
      
    } catch (error) {
      console.error('RAG risk scoring failed:', error);
      return this.generateFallbackRiskScore(customer, indicators);
    }
  }

  private calculateBaseRiskScore(customer: CorporateCustomer, indicators: FinancialIndicator[]): number {
    let score = 100; // Start with perfect score
    
    // Deduct based on risk rating
    const riskRatingDeductions = {
      'Low': 0,
      'Medium': 20,
      'High': 40,
      'Critical': 60
    };
    score -= riskRatingDeductions[customer.riskRating] || 0;
    
    // Deduct based on indicators
    indicators.forEach(indicator => {
      if (indicator.severity === 'Critical') score -= 15;
      else if (indicator.severity === 'High') score -= 10;
      else if (indicator.severity === 'Medium') score -= 5;
    });
    
    // Deduct based on stress probability
    if (customer.stressProbability > 70) score -= 20;
    else if (customer.stressProbability > 50) score -= 10;
    else if (customer.stressProbability > 30) score -= 5;
    
    // Ensure score is within bounds
    return Math.max(0, Math.min(100, score));
  }

  private adjustScoreWithKnowledge(
    baseScore: number,
    documents: BankingKnowledgeDocument[],
    customer: CorporateCustomer,
    indicators: FinancialIndicator[]
  ): number {
    let adjustedScore = baseScore;
    
    // Check for regulatory compliance issues
    const regulatoryDocs = documents.filter(doc => doc.category === 'Regulatory');
    if (regulatoryDocs.length > 0) {
      // If regulatory documents are relevant, it might indicate compliance risk
      adjustedScore -= 5;
    }
    
    // Check for industry-specific risks
    const industryDocs = documents.filter(doc => doc.industry === customer.industry);
    if (industryDocs.length > 0) {
      // Industry-specific knowledge might indicate higher risk awareness
      adjustedScore -= 3;
    }
    
    // Check for case studies (learned from past failures)
    const caseStudies = documents.filter(doc => doc.category === 'Case Studies');
    if (caseStudies.length > 0) {
      adjustedScore -= 8;
    }
    
    // Check if documents mention early warning signs that match current indicators
    const earlyWarningDocs = documents.filter(doc => 
      doc.content.toLowerCase().includes('early warning') ||
      doc.content.toLowerCase().includes('warning sign')
    );
    
    if (earlyWarningDocs.length > 0) {
      const earlyWarningMatches = this.countEarlyWarningMatches(earlyWarningDocs, indicators);
      adjustedScore -= (earlyWarningMatches * 3);
    }
    
    return Math.max(0, Math.min(100, adjustedScore));
  }

  private countEarlyWarningMatches(documents: BankingKnowledgeDocument[], indicators: FinancialIndicator[]): number {
    let matches = 0;
    const warningTerms = [
      'delay', 'declining', 'increase', 'concentration', 'deteriorat', 
      'volatile', 'overdraft', 'burn rate', 'runway', 'aging'
    ];
    
    documents.forEach(doc => {
      warningTerms.forEach(term => {
        if (doc.content.toLowerCase().includes(term)) {
          // Check if any indicator matches this warning
          const hasMatchingIndicator = indicators.some(ind => 
            ind.name.toLowerCase().includes(term) ||
            ind.trend.toLowerCase().includes('deteriorating') ||
            ind.trend.toLowerCase().includes('volatile')
          );
          
          if (hasMatchingIndicator) {
            matches++;
          }
        }
      });
    });
    
    return matches;
  }

  private identifyContributingFactors(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[],
    documents: BankingKnowledgeDocument[]
  ): Array<{
    factor: string;
    impact: number;
    evidence: string;
    recommendation: string;
  }> {
    const factors: Array<{
      factor: string;
      impact: number;
      evidence: string;
      recommendation: string;
    }> = [];
    
    // Add factors from high severity indicators
    indicators
      .filter(ind => ind.severity === 'High' || ind.severity === 'Critical')
      .forEach(indicator => {
        // Find relevant knowledge for this indicator
        const relevantDocs = documents.filter(doc => 
          doc.content.toLowerCase().includes(indicator.name.toLowerCase().split(' ')[0]) ||
          (doc.riskFactor && indicator.name.toLowerCase().includes(doc.riskFactor.toLowerCase()))
        );
        
        let recommendation = 'Monitor closely and consider risk mitigation strategies';
        if (relevantDocs.length > 0) {
          // Extract recommendation from most relevant document
          const doc = relevantDocs[0];
          const sentences = doc.content.split('.');
          const recommendationSentence = sentences.find(s => 
            s.toLowerCase().includes('recommend') || 
            s.toLowerCase().includes('suggest') ||
            s.toLowerCase().includes('action')
          );
          if (recommendationSentence) {
            recommendation = recommendationSentence.trim();
          }
        }
        
        factors.push({
          factor: indicator.name,
          impact: indicator.severity === 'Critical' ? 90 : 70,
          evidence: `${indicator.name} is ${indicator.trend} at ${indicator.currentValue} ${indicator.unit}`,
          recommendation
        });
      });
    
    // Add industry-specific factors
    const industryDocs = documents.filter(doc => doc.industry === customer.industry);
    if (industryDocs.length > 0) {
      const uniqueRiskFactors = [...new Set(industryDocs.map(doc => doc.riskFactor).filter(Boolean))];
      uniqueRiskFactors.forEach(riskFactor => {
        if (riskFactor && !factors.some(f => f.factor.includes(riskFactor))) {
          factors.push({
            factor: `${customer.industry} ${riskFactor}`,
            impact: 60,
            evidence: `Industry-specific ${riskFactor.toLowerCase()} risk identified`,
            recommendation: 'Review industry best practices and benchmarks'
          });
        }
      });
    }
    
    return factors.slice(0, 5); // Return top 5 factors
  }

  private extractEarlyWarningSigns(
    documents: BankingKnowledgeDocument[],
    indicators: FinancialIndicator[]
  ): string[] {
    const warnings: string[] = [];
    const warningPatterns = [
      { pattern: /early warning sign[s]?:?\s*(.+?)(?:\.|$)/gi, extract: (match: string) => match },
      { pattern: /watch for\s*(.+?)(?:\.|$)/gi, extract: (match: string) => `Watch for: ${match}` },
      { pattern: /monitor\s*(.+?)(?:\.|$)/gi, extract: (match: string) => `Monitor: ${match}` },
      { pattern: /increasing\s*(.+?)risk/gi, extract: (match: string) => `Increasing ${match} risk` },
      { pattern: /declining\s*(.+?)(?:\.|$)/gi, extract: (match: string) => `Declining ${match}` }
    ];
    
    documents.forEach(doc => {
      warningPatterns.forEach(({ pattern, extract }) => {
        const matches = [...doc.content.matchAll(pattern)];
        matches.forEach(match => {
          if (match[1]) {
            const warning = extract(match[1].trim());
            warnings.push(warning);
          }
        });
      });
    });
    
    // Deduplicate and limit
    return [...new Set(warnings)].slice(0, 10);
  }

  private compareToIndustryBenchmarks(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[]
  ): any {
    const industryWeights = INDUSTRY_RISK_WEIGHTS[customer.industry as keyof typeof INDUSTRY_RISK_WEIGHTS];
    
    if (!industryWeights) {
      return {
        industry: customer.industry,
        message: 'No specific benchmarks available for this industry',
        comparison: 'Generic benchmarks applied'
      };
    }
    
    const comparisons = indicators.map(indicator => {
      const factorName = Object.keys(industryWeights).find(key => 
        indicator.name.toLowerCase().includes(key.toLowerCase())
      );
      
      if (factorName) {
        const weight = industryWeights[factorName as keyof typeof industryWeights];
        return {
          indicator: indicator.name,
          weight: weight * 100,
          currentValue: indicator.currentValue,
          severity: indicator.severity,
          industryFocus: 'High'
        };
      }
      
      return {
        indicator: indicator.name,
        weight: 5, // Default weight for non-industry-specific factors
        currentValue: indicator.currentValue,
        severity: indicator.severity,
        industryFocus: 'Low'
      };
    });
    
    return {
      industry: customer.industry,
      topWeightedFactors: Object.entries(industryWeights)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([factor, weight]) => ({ factor, weight: weight * 100 })),
      indicatorComparisons: comparisons
    };
  }

  private generateRAGInsights(
    documents: BankingKnowledgeDocument[],
    customer: CorporateCustomer,
    indicators: FinancialIndicator[]
  ): string[] {
    const insights: string[] = [];
    
    // Industry-specific insights
    const industryDocs = documents.filter(doc => doc.industry === customer.industry);
    if (industryDocs.length > 0) {
      insights.push(`Based on ${industryDocs.length} ${customer.industry}-specific knowledge sources`);
      
      // Extract key insights from industry documents
      industryDocs.slice(0, 2).forEach(doc => {
        const firstSentence = doc.content.split('.')[0];
        insights.push(`Industry context: ${firstSentence}`);
      });
    }
    
    // Regulatory insights
    const regulatoryDocs = documents.filter(doc => doc.category === 'Regulatory');
    if (regulatoryDocs.length > 0) {
      insights.push(`Consider ${regulatoryDocs.length} regulatory frameworks in risk assessment`);
    }
    
    // Early warning insights
    const highRiskIndicators = indicators.filter(ind => ind.severity === 'High' || ind.severity === 'Critical');
    if (highRiskIndicators.length > 0) {
      insights.push(`${highRiskIndicators.length} high-severity indicators align with known risk patterns`);
    }
    
    // Best practices insights
    const bestPracticeDocs = documents.filter(doc => doc.category === 'Best Practices');
    if (bestPracticeDocs.length > 0) {
      insights.push(`${bestPracticeDocs.length} best practice documents available for mitigation strategies`);
    }
    
    return insights.slice(0, 5);
  }

  private calculateConfidenceScore(
    documents: BankingKnowledgeDocument[],
    indicators: FinancialIndicator[]
  ): number {
    let confidence = 0.7; // Base confidence
    
    // Increase confidence based on document relevance
    const industryDocs = documents.filter(doc => doc.industry);
    confidence += (industryDocs.length * 0.05);
    
    // Increase confidence based on regulatory documents
    const regulatoryDocs = documents.filter(doc => doc.category === 'Regulatory');
    confidence += (regulatoryDocs.length * 0.03);
    
    // Increase confidence based on indicator completeness
    const hasFinancialIndicators = indicators.length >= 5;
    if (hasFinancialIndicators) confidence += 0.1;
    
    // Cap at 0.95
    return Math.min(0.95, confidence);
  }

  private generateFallbackRiskScore(
    customer: CorporateCustomer,
    indicators: FinancialIndicator[]
  ) {
    const baseScore = this.calculateBaseRiskScore(customer, indicators);
    
    return {
      score: Math.round(baseScore),
      severity: calculateRiskSeverity(baseScore),
      confidence: 70,
      contributingFactors: indicators
        .filter(ind => ind.severity === 'High' || ind.severity === 'Critical')
        .slice(0, 3)
        .map(ind => ({
          factor: ind.name,
          impact: ind.severity === 'Critical' ? 90 : 70,
          evidence: `${ind.name} at ${ind.currentValue} ${ind.unit}`,
          recommendation: 'Review and monitor this indicator'
        })),
      earlyWarningSigns: [
        'Using fallback risk assessment',
        'Consider enhancing data quality for better analysis'
      ],
      industryBenchmarkComparison: {
        industry: customer.industry,
        message: 'Fallback analysis - industry benchmarks not available'
      },
      ragInsights: ['RAG system temporarily unavailable - using basic risk assessment']
    };
  }

  async generateDetailedRiskReport(
    customer: CorporateCustomer,
    riskAssessment: any
  ): Promise<string> {
    try {
      if (!this.ai) {
        return this.generateBasicRiskReport(customer, riskAssessment);
      }
      
      const prompt = `
        Generate a comprehensive RAG-enhanced risk assessment report.
        
        CUSTOMER:
        - Name: ${customer.name}
        - Industry: ${customer.industry}
        - Size: ${customer.size}
        - Risk Rating: ${customer.riskRating}
        - Total Exposure: $${customer.totalExposure.toLocaleString()}
        
        RISK ASSESSMENT:
        - Overall Score: ${riskAssessment.score}/100
        - Severity: ${riskAssessment.severity}
        - Confidence: ${riskAssessment.confidence}%
        
        CONTRIBUTING FACTORS:
        ${riskAssessment.contributingFactors.map((f: any) => 
          `- ${f.factor}: ${f.evidence} (Impact: ${f.impact}/100)`
        ).join('\n')}
        
        EARLY WARNING SIGNS:
        ${riskAssessment.earlyWarningSigns.map((s: string) => `- ${s}`).join('\n')}
        
        INDUSTRY BENCHMARKS:
        ${JSON.stringify(riskAssessment.industryBenchmarkComparison, null, 2)}
        
        RAG INSIGHTS:
        ${riskAssessment.ragInsights.map((i: string) => `- ${i}`).join('\n')}
        
        Please provide a professional risk report with:
        1. Executive Summary
        2. Risk Score Explanation
        3. Key Risk Drivers
        4. Early Warning Analysis
        5. Industry Context
        6. Recommended Actions
        7. Monitoring Plan
        
        Format the report for banking risk officers.
      `;
      
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          temperature: 0.7,
          maxOutputTokens: 2000
        }
      });
      
      return response.text;
      
    } catch (error) {
      console.error('Detailed report generation failed:', error);
      return this.generateBasicRiskReport(customer, riskAssessment);
    }
  }

  private generateBasicRiskReport(customer: CorporateCustomer, riskAssessment: any): string {
    return `
# RAG-Enhanced Risk Assessment Report
## ${customer.name}

### Executive Summary
Overall Risk Score: **${riskAssessment.score}/100** (${riskAssessment.severity})
Assessment Confidence: ${riskAssessment.confidence}%

### Risk Assessment Details
**Customer Profile:**
- Industry: ${customer.industry}
- Company Size: ${customer.size}
- Total Exposure: $${customer.totalExposure.toLocaleString()}
- Current Risk Rating: ${customer.riskRating}

**Key Risk Drivers:**
${riskAssessment.contributingFactors.map((f: any) => 
  `- **${f.factor}**: ${f.evidence} (Impact: ${f.impact}/100)\n  Recommendation: ${f.recommendation}`
).join('\n\n')}

**Early Warning Signs:**
${riskAssessment.earlyWarningSigns.map((s: string) => `- ${s}`).join('\n')}

**Industry Context:**
${riskAssessment.industryBenchmarkComparison.message || 'Industry benchmarks considered in assessment'}

**RAG-Enhanced Insights:**
${riskAssessment.ragInsights.map((i: string) => `- ${i}`).join('\n')}

### Recommended Actions
1. **Immediate Actions (0-7 days):**
   - Review high-impact risk factors
   - Establish monitoring frequency: ${riskAssessment.severity === 'Critical' || riskAssessment.severity === 'High' ? 'Daily' : 'Weekly'}

2. **Short-term Actions (8-30 days):**
   - Implement risk mitigation strategies
   - Schedule follow-up assessment

3. **Long-term Actions (31-90 days):**
   - Review industry best practices
   - Consider portfolio rebalancing if risk persists

### Monitoring Plan
- **Frequency:** ${riskAssessment.severity === 'Critical' ? 'Daily' : riskAssessment.severity === 'High' ? 'Weekly' : 'Monthly'}
- **Key Metrics:** ${riskAssessment.contributingFactors.slice(0, 3).map((f: any) => f.factor).join(', ')}
- **Review Points:** ${riskAssessment.earlyWarningSigns.slice(0, 3).join(', ')}

---
*Report generated using RAG-enhanced risk assessment system*
*Confidence: ${riskAssessment.confidence}%*
    `;
  }
}

// Singleton instance
export const enhancedRagService = new EnhancedRAGService(process.env.REACT_APP_GEMINI_API_KEY);