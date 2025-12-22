import React, { useMemo } from 'react';
import { Icons, MOCK_INTEGRATIONS } from '../constants';
import { User, CorporateCustomer, FinancialIndicator } from '../types';

interface DashboardProps {
  user: User;
  customers: CorporateCustomer[];
}

const Dashboard: React.FC<DashboardProps> = ({ user, customers }) => {
  const liquidityMetrics = useMemo(() => {
    const totalCustomers = customers.length;
    const atRiskCustomers = customers.filter(c => c.predictedLiquidityStatus === 'Stress' || c.predictedLiquidityStatus === 'Critical').length;
    const watchCustomers = customers.filter(c => c.predictedLiquidityStatus === 'Watch').length;
    const healthyCustomers = customers.filter(c => c.predictedLiquidityStatus === 'Healthy').length;
    
    const totalExposure = customers.reduce((sum, c) => sum + c.totalExposure, 0);
    const atRiskExposure = customers
      .filter(c => c.predictedLiquidityStatus === 'Stress' || c.predictedLiquidityStatus === 'Critical')
      .reduce((sum, c) => sum + c.totalExposure, 0);
    
    const avgStressProbability = customers.reduce((sum, c) => sum + c.stressProbability, 0) / totalCustomers;
    
    // Calculate imminent risks (within 30 days)
    const imminentRisks = customers.filter(c => c.daysToPotentialStress <= 30).length;
    
    // Top risk factors across portfolio
    const allRiskFactors = customers.flatMap(c => c.keyRiskFactors);
    const riskFactorCounts = allRiskFactors.reduce((acc: Record<string, number>, factor) => {
      acc[factor.description] = (acc[factor.description] || 0) + 1;
      return acc;
    }, {});
    
    const topRiskFactors = Object.entries(riskFactorCounts)
      .sort(([, a]: [string, number], [, b]: [string, number]) => b - a)
      .slice(0, 3)
      .map(([desc, count]) => ({ description: desc, count }));

    let portfolioRiskLevel: 'Low' | 'Medium' | 'High' | 'Critical' = 'Low';
    let riskColor = 'text-emerald-500';
    let riskBg = 'bg-emerald-50';

    const riskPercentage = (atRiskExposure / totalExposure) * 100;
    
    if (riskPercentage > 20) {
      portfolioRiskLevel = 'Critical';
      riskColor = 'text-red-600';
      riskBg = 'bg-red-50';
    } else if (riskPercentage > 10) {
      portfolioRiskLevel = 'High';
      riskColor = 'text-orange-600';
      riskBg = 'bg-orange-50';
    } else if (riskPercentage > 5) {
      portfolioRiskLevel = 'Medium';
      riskColor = 'text-amber-600';
      riskBg = 'bg-amber-50';
    }

    return {
      totalCustomers,
      atRiskCustomers,
      watchCustomers,
      healthyCustomers,
      totalExposure,
      atRiskExposure,
      riskPercentage: Math.round(riskPercentage),
      avgStressProbability: Math.round(avgStressProbability),
      portfolioRiskLevel,
      riskColor,
      riskBg,
      imminentRisks,
      topRiskFactors,
      topAtRiskCustomers: customers
        .filter(c => c.predictedLiquidityStatus === 'Stress' || c.predictedLiquidityStatus === 'Critical')
        .sort((a, b) => b.stressProbability - a.stressProbability)
        .slice(0, 5)
    };
  }, [customers]);

  const connectedTools = MOCK_INTEGRATIONS.filter(int => 
    user.bank?.connectedIntegrations?.includes(int.id)
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-4 bg-blue-600 rounded-full" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Live Risk Intelligence</h2>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Liquidity Risk Dashboard</h1>
          <p className="text-slate-500 mt-1 font-medium">Real-time cash flow stress prediction for <span className="text-blue-600">{user.bank?.name}</span> corporate portfolio</p>
        </div>
        <div className="flex items-center gap-3 px-6 py-3 bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/20">
           <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
           <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">AI Prediction Engine Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Portfolio Health Card */}
        <div className="lg:col-span-2 bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-100 p-12 overflow-hidden relative">
          <div className="flex flex-col md:flex-row items-center gap-16 relative z-10">
            {/* Portfolio Health Gauge */}
            <div className="relative w-64 h-64 flex flex-col items-center justify-center">
               <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle 
                    cx="50" cy="50" r="45" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    className="text-slate-50" 
                  />
                  <circle 
                    cx="50" cy="50" r="45" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (liquidityMetrics.riskPercentage / 100)}`}
                    strokeLinecap="round"
                    className="text-red-500 transition-all duration-1000 ease-out drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                  />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-6xl font-black text-slate-900">{100 - liquidityMetrics.riskPercentage}%</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Portfolio Healthy</span>
               </div>
            </div>

            <div className="flex-1 space-y-8 w-full">
               <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                  <div>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Overall Risk Profile</p>
                     <p className={`text-4xl font-black ${liquidityMetrics.riskColor}`}>{liquidityMetrics.portfolioRiskLevel}</p>
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase ${liquidityMetrics.riskBg} ${liquidityMetrics.riskColor}`}>
                     At Risk: ${(liquidityMetrics.atRiskExposure / 1000000).toFixed(1)}M
                  </div>
               </div>

               <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <p className="text-[9px] font-black text-emerald-600 uppercase mb-1">Healthy</p>
                    <p className="text-xl font-black text-emerald-700">{liquidityMetrics.healthyCustomers}</p>
                    <p className="text-[10px] text-emerald-500 font-medium">Customers</p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                    <p className="text-[9px] font-black text-amber-600 uppercase mb-1">Watch</p>
                    <p className="text-xl font-black text-amber-700">{liquidityMetrics.watchCustomers}</p>
                    <p className="text-[10px] text-amber-500 font-medium">Customers</p>
                  </div>
                  <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                    <p className="text-[9px] font-black text-red-600 uppercase mb-1">At Risk</p>
                    <p className="text-xl font-black text-red-700">{liquidityMetrics.atRiskCustomers}</p>
                    <p className="text-[10px] text-red-500 font-medium">Customers</p>
                  </div>
               </div>
            </div>
          </div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50" />
        </div>

        {/* AI Risk Exposure Report */}
        <div className="bg-slate-900 rounded-[3rem] shadow-2xl p-10 text-white relative overflow-hidden group">
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Icons.Alert />
              </div>
              <span className="text-[10px] font-black tracking-[0.2em] uppercase text-blue-300">Top Risk Factors</span>
            </div>
            
            <div className="flex-1 space-y-6 mb-10">
               <h3 className="text-2xl font-black leading-tight">Common Risk Patterns</h3>
               <div className="space-y-4">
                  {liquidityMetrics.topRiskFactors.length > 0 ? liquidityMetrics.topRiskFactors.map((factor, idx) => (
                    <div key={idx} className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                       <div className="flex justify-between items-start mb-1">
                          <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Factor #{idx + 1}</span>
                          <span className="text-[9px] font-black px-2 py-0.5 bg-white/20 rounded uppercase">
                            {factor.count} customers
                          </span>
                       </div>
                       <p className="text-xs font-bold text-white mb-1">{factor.description}</p>
                       <p className="text-[10px] text-slate-400 font-medium italic">Requires proactive monitoring.</p>
                    </div>
                  )) : (
                    <p className="text-sm text-blue-200">No dominant risk patterns detected.</p>
                  )}
               </div>
            </div>

            <button className="w-full py-4 bg-white text-slate-900 font-black rounded-2xl hover:bg-blue-50 transition-all transform active:scale-[0.98] shadow-xl flex items-center justify-center gap-3">
              Generate Risk Report
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 -mr-16 -mt-16 rounded-full blur-2xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* At-Risk Customers Table */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black text-slate-900">Imminent Risk Customers</h2>
            <span className="text-xs font-black text-red-500 uppercase tracking-widest flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              {liquidityMetrics.imminentRisks} within 30 days
            </span>
          </div>
          <div className="space-y-6">
            {liquidityMetrics.topAtRiskCustomers.map((customer) => (
              <div key={customer.id} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 group hover:bg-white hover:shadow-xl hover:border-red-100 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">{customer.name}</h3>
                    <p className="text-xs text-slate-500">{customer.industry} • {customer.size}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-xs font-black px-3 py-1 rounded-full uppercase ${
                      customer.predictedLiquidityStatus === 'Critical' ? 'bg-red-500 text-white' : 
                      customer.predictedLiquidityStatus === 'Stress' ? 'bg-orange-500 text-white' : 'bg-amber-500 text-white'
                    }`}>
                      {customer.predictedLiquidityStatus}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">${(customer.totalExposure / 1000).toFixed(0)}K exposure</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Stress Probability:</span>
                    <span className="font-black text-red-600">{customer.stressProbability}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Days to Potential Stress:</span>
                    <span className="font-black text-amber-600">{customer.daysToPotentialStress} days</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-red-500 transition-all duration-1000" 
                      style={{ width: `${customer.stressProbability}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
            {liquidityMetrics.topAtRiskCustomers.length === 0 && (
              <div className="text-center py-8">
                <p className="text-slate-400">No at-risk customers detected.</p>
              </div>
            )}
          </div>
        </div>

        {/* Data Integration Status */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10">
           <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-black text-slate-900">Data Source Heartbeat</h2>
              <span className="text-[10px] font-black text-emerald-500 uppercase flex items-center gap-1">
                <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
                Live Stream
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {connectedTools.map(tool => (
                <div key={tool.id} className="flex flex-col p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-blue-200 transition-colors group">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">{tool.icon}</span>
                    <div className="flex items-center gap-1.5">
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                       <span className="text-[9px] font-black text-slate-400 uppercase">Streaming</span>
                    </div>
                  </div>
                  <h4 className="font-black text-sm text-slate-900 mb-1">{tool.name}</h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{tool.category}</p>
                  <p className="text-[10px] text-slate-500 mt-2">Refreshed 5m ago</p>
                </div>
              ))}
            </div>
            
            <div className="mt-8 p-6 bg-blue-50 rounded-3xl border border-blue-100 flex items-center gap-4">
               <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Icons.Chart />
               </div>
               <p className="text-xs text-blue-900 font-bold leading-relaxed">
                  CashFlowAI is currently monitoring <span className="text-blue-600">{liquidityMetrics.totalCustomers} corporate customers</span> across {user.bank?.regions?.length || 1} regions.
               </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;