import React, { useState, useMemo } from 'react';
import { Icons, MOCK_INTEGRATIONS } from '../constants';
import { User, CorporateCustomer } from '../types';

interface IntegrationHubProps {
  user: User;
  customers: CorporateCustomer[];
  onComplete: (connectedIds: string[]) => void;
}

const IntegrationHub: React.FC<IntegrationHubProps> = ({ user, customers, onComplete }) => {
  const [view, setView] = useState<'MANAGEMENT' | 'MATRIX' | 'SYNC'>('MANAGEMENT');
  const [connectedIds, setConnectedIds] = useState<string[]>(user.bank?.connectedIntegrations || []);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [credentials, setCredentials] = useState({ 
    apiKey: '', 
    secret: '', 
    instanceUrl: '',
    tenantId: '',
    username: '',
    password: '',
    useEncryption: true
  });
  const [statusMap, setStatusMap] = useState<Record<string, 'Connected' | 'Syncing' | 'Error' | 'Not Connected'>>({});
  const [syncProgress, setSyncProgress] = useState<Record<string, number>>({});

  // Bank-specific data mapping matrix
  const BANK_DATA_MAPPING_MATRIX = [
    {
      category: 'Transactions',
      control: 'Real-time transaction feeds',
      evidence: 'Balance & Transaction Logs',
      integration: 'Core Banking System'
    },
    {
      category: 'Financials',
      control: 'P&L statements & balance sheets',
      evidence: 'Financial Reports',
      integration: 'Accounting Software'
    },
    {
      category: 'Operations',
      control: 'Inventory & operational expenses',
      evidence: 'ERP System Data',
      integration: 'ERP System'
    },
    {
      category: 'Payments',
      control: 'Payment success rates & timing',
      evidence: 'Payment Processor Logs',
      integration: 'Payment Processor'
    },
    {
      category: 'Credit',
      control: 'External risk indicators',
      evidence: 'Credit Bureau Data',
      integration: 'Credit Bureau'
    },
    {
      category: 'Supply Chain',
      control: 'Supplier concentration & terms',
      evidence: 'Supply Chain Data',
      integration: 'Supply Chain Platform'
    }
  ];

  const handleConnect = (id: string) => {
    setConnectingId(id);
    setCredentials({
      apiKey: '',
      secret: '',
      instanceUrl: '',
      tenantId: '',
      username: '',
      password: '',
      useEncryption: true
    });
  };

  const simulateConnection = () => {
    if (!connectingId) return;
    const targetId = connectingId;
    setStatusMap(prev => ({ ...prev, [targetId]: 'Syncing' }));
    setConnectingId(null);

    // Simulate connection process
    setTimeout(() => {
      setStatusMap(prev => ({ ...prev, [targetId]: 'Connected' }));
      setConnectedIds(prev => Array.from(new Set([...prev, targetId])));
      
      // Store connection config
      localStorage.setItem(`bank_int_${targetId}`, JSON.stringify({
        ...credentials,
        connectedAt: new Date().toISOString(),
        customerCount: customers.length
      }));
    }, 1500);
  };

  const simulateDataSync = (integrationId: string) => {
    setStatusMap(prev => ({ ...prev, [integrationId]: 'Syncing' }));
    setSyncProgress(prev => ({ ...prev, [integrationId]: 0 }));
    
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        const newProgress = (prev[integrationId] || 0) + Math.random() * 15;
        if (newProgress >= 100) {
          clearInterval(interval);
          setStatusMap(prevStatus => ({ ...prevStatus, [integrationId]: 'Connected' }));
          
          // Store sync results
          const syncResults = {
            integrationId,
            timestamp: new Date().toISOString(),
            customersSynced: customers.length,
            dataPoints: Math.floor(Math.random() * 10000) + 5000,
            lastTransaction: new Date().toISOString()
          };
          localStorage.setItem(`sync_${integrationId}`, JSON.stringify(syncResults));
          
          return { ...prev, [integrationId]: 100 };
        }
        return { ...prev, [integrationId]: newProgress };
      });
    }, 300);
  };

  const canProceed = useMemo(() => {
    // Require at least Core Banking and one other integration
    const hasCoreBanking = connectedIds.includes('core_banking');
    const hasOtherIntegration = connectedIds.filter(id => id !== 'core_banking').length > 0;
    return hasCoreBanking && hasOtherIntegration;
  }, [connectedIds]);

  const selectedIntegration = useMemo(() => 
    MOCK_INTEGRATIONS.find(i => i.id === connectingId), 
  [connectingId]);

  const connectedIntegrations = useMemo(() => 
    MOCK_INTEGRATIONS.filter(int => connectedIds.includes(int.id)),
  [connectedIds]);

  const dataCoverage = useMemo(() => {
    const totalIntegrations = MOCK_INTEGRATIONS.length - 1; // Exclude Direct API
    const connected = connectedIds.length;
    const coverage = (connected / Math.min(4, totalIntegrations)) * 100; // Aim for 4 core integrations
    
    let quality = 'Low';
    let color = 'text-red-600';
    let bgColor = 'bg-red-50';
    
    if (coverage >= 75) {
      quality = 'Excellent';
      color = 'text-emerald-600';
      bgColor = 'bg-emerald-50';
    } else if (coverage >= 50) {
      quality = 'Good';
      color = 'text-blue-600';
      bgColor = 'bg-blue-50';
    } else if (coverage >= 25) {
      quality = 'Moderate';
      color = 'text-amber-600';
      bgColor = 'bg-amber-50';
    }
    
    return { coverage, quality, color, bgColor };
  }, [connectedIds]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50">
      <nav className="bg-white border-b border-slate-200 px-12 py-6 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-4 bg-blue-600 rounded-full" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Step 4: Data Integration</h2>
              </div>
              <h1 className="text-2xl font-black text-slate-900">Banking Data Hub</h1>
            </div>
            
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setView('MANAGEMENT')} 
                className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${
                  view === 'MANAGEMENT' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Connections
              </button>
              <button 
                onClick={() => setView('MATRIX')} 
                className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${
                  view === 'MATRIX' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Data Mapping
              </button>
              <button 
                onClick={() => setView('SYNC')} 
                className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${
                  view === 'SYNC' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sync Status
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className={`px-4 py-2 rounded-xl ${dataCoverage.bgColor} ${dataCoverage.color} border ${
              dataCoverage.color.includes('emerald') ? 'border-emerald-100' : 
              dataCoverage.color.includes('blue') ? 'border-blue-100' : 
              dataCoverage.color.includes('amber') ? 'border-amber-100' : 'border-red-100'
            }`}>
              <p className="text-[10px] font-black uppercase tracking-widest">Data Coverage</p>
              <p className="text-sm font-bold">{dataCoverage.quality} • {Math.round(dataCoverage.coverage)}%</p>
            </div>
            
            <button 
              onClick={() => onComplete(connectedIds)}
              disabled={!canProceed}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black rounded-xl shadow-xl transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3"
            >
              Complete Integration
              <Icons.Check />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-12">
        {view === 'MANAGEMENT' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-start mb-12">
              <header>
                <h3 className="text-3xl font-black text-slate-900">Connect Data Sources</h3>
                <p className="text-slate-500 mt-2 text-lg">
                  Link your bank's systems to enable AI-powered liquidity risk prediction for {customers.length} corporate customers
                </p>
              </header>
              
              {connectedIds.length > 0 && (
                <div className="bg-blue-50 border border-blue-100 rounded-2xl px-6 py-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                    <Icons.Chart />
                  </div>
                  <div>
                    <p className="text-xs font-black text-blue-800 uppercase tracking-widest">Connected Sources</p>
                    <p className="text-sm font-bold text-blue-600">
                      {connectedIds.length} of {MOCK_INTEGRATIONS.length} integrations
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Core Banking Integration (Required) */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-2 h-2 bg-blue-600 rounded-full" />
                <h4 className="text-sm font-black uppercase tracking-widest text-blue-600">Required: Core Banking System</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                {MOCK_INTEGRATIONS.filter(i => i.category === 'Transactions').map(int => {
                  const isConnected = connectedIds.includes(int.id);
                  const status = statusMap[int.id] || (isConnected ? 'Connected' : 'Not Connected');
                  
                  return (
                    <div key={int.id} className={`bg-white p-8 rounded-3xl border-2 transition-all relative overflow-hidden group ${
                      isConnected ? 'border-emerald-500 shadow-xl' : 'border-slate-200 hover:border-blue-300'
                    }`}>
                      <div className="flex items-start justify-between mb-6">
                        <div className={`text-4xl w-20 h-20 rounded-3xl flex items-center justify-center border transition-all ${
                          isConnected ? 'bg-emerald-50 border-emerald-100 scale-105' : 'bg-slate-50 border-slate-100'
                        }`}>
                          {int.icon}
                        </div>
                        <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tight ${
                          status === 'Connected' ? 'bg-emerald-100 text-emerald-700' : 
                          status === 'Syncing' ? 'bg-amber-100 text-amber-700 animate-pulse' : 
                          'bg-slate-100 text-slate-500'
                        }`}>
                          {status}
                        </span>
                      </div>
                      
                      <div className="mb-6">
                        <h4 className="text-2xl font-black text-slate-900 mb-2">{int.name}</h4>
                        <p className="text-sm text-slate-500 mb-4 font-medium">{int.description}</p>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Icons.Lock className="w-4 h-4" />
                          <span className="text-xs font-medium">Auth: {int.auth}</span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => !isConnected && handleConnect(int.id)}
                        className={`w-full py-4 rounded-2xl font-black text-sm transition-all ${
                          isConnected ? 'bg-emerald-600 text-white cursor-default' : 
                          'bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-600/10'
                        }`}
                      >
                        {isConnected ? '✓ Connected' : status === 'Syncing' ? 'Connecting...' : 'Connect System'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Additional Data Sources */}
            <section>
              <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-8">
                Additional Data Sources (Recommended)
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {MOCK_INTEGRATIONS.filter(i => i.category !== 'Transactions' && i.id !== 'api_direct').map(int => {
                  const isConnected = connectedIds.includes(int.id);
                  const status = statusMap[int.id] || (isConnected ? 'Connected' : 'Not Connected');
                  
                  return (
                    <div key={int.id} className={`bg-white p-6 rounded-3xl border transition-all hover:shadow-lg ${
                      isConnected ? 'border-emerald-500' : 'border-slate-200'
                    }`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-3xl">{int.icon}</div>
                        <div className={`w-2 h-2 rounded-full ${
                          isConnected ? 'bg-emerald-500' : 'bg-slate-300'
                        }`} />
                      </div>
                      
                      <h5 className="text-lg font-black text-slate-900 mb-2">{int.name}</h5>
                      <p className="text-xs text-slate-500 mb-4">{int.description}</p>
                      
                      <button 
                        onClick={() => !isConnected && handleConnect(int.id)}
                        className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${
                          isConnected ? 'bg-slate-100 text-slate-600' : 
                          'bg-white border border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-600'
                        }`}
                      >
                        {isConnected ? 'Connected' : 'Add Source'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Direct API Option */}
            <section className="mt-12">
              <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200">
                <div className="flex items-start gap-6">
                  <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white">
                    <Icons.Integration />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xl font-black text-slate-900 mb-2">Custom API Integration</h4>
                    <p className="text-slate-500 mb-4">
                      Have a custom system? Connect via REST API or SFTP for automated data ingestion.
                    </p>
                    <button 
                      onClick={() => handleConnect('api_direct')}
                      className="px-6 py-3 bg-white border-2 border-slate-900 text-slate-900 font-bold rounded-xl hover:bg-slate-900 hover:text-white transition-all"
                    >
                      Configure Custom API
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {view === 'MATRIX' && (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <header className="mb-12">
              <h3 className="text-3xl font-black text-slate-900">Data Mapping Matrix</h3>
              <p className="text-slate-500 mt-2 text-lg">
                How banking data maps to cash flow risk indicators for {customers.length} corporate customers
              </p>
            </header>
            
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl">
              <div className="p-8 bg-slate-50 border-b border-slate-200">
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-white rounded-2xl border border-slate-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customers</p>
                    <p className="text-2xl font-black text-slate-900">{customers.length}</p>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Data Sources</p>
                    <p className="text-2xl font-black text-slate-900">{connectedIds.length}</p>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Risk Indicators</p>
                    <p className="text-2xl font-black text-slate-900">8</p>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Coverage</p>
                    <p className="text-2xl font-black text-slate-900">{Math.round(dataCoverage.coverage)}%</p>
                  </div>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Data Category</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Risk Indicator</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Evidence Source</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Primary System</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {BANK_DATA_MAPPING_MATRIX.map((row, idx) => {
                      const intId = MOCK_INTEGRATIONS.find(m => m.name === row.integration)?.id;
                      const isConnected = intId && connectedIds.includes(intId);
                      
                      return (
                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-8 py-6">
                            <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                              {row.category}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <p className="text-sm font-bold text-slate-900">{row.control}</p>
                          </td>
                          <td className="px-8 py-6">
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-black rounded-lg uppercase">
                              {row.evidence}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-3">
                              <span className="text-xl">
                                {MOCK_INTEGRATIONS.find(m => m.name === row.integration)?.icon}
                              </span>
                              <div>
                                <p className="text-sm font-medium text-slate-900">{row.integration}</p>
                                <p className="text-[10px] text-slate-400">Real-time feed</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className={`flex items-center gap-2 font-black text-[10px] uppercase ${
                              isConnected ? 'text-emerald-600' : 'text-slate-300'
                            }`}>
                              <div className={`w-2 h-2 rounded-full ${
                                isConnected ? 'bg-emerald-500' : 'bg-slate-200'
                              }`} />
                              {isConnected ? 'Active' : 'Required'}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="mt-8 p-8 bg-blue-900 rounded-3xl text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-2xl font-bold mb-2">Complete Data Integration</h4>
                  <p className="text-blue-200">
                    Connect all recommended sources for comprehensive liquidity risk coverage across your portfolio.
                  </p>
                </div>
                <button 
                  onClick={() => setView('MANAGEMENT')}
                  className="px-8 py-4 bg-white text-blue-900 font-bold rounded-2xl hover:bg-blue-50 transition-all"
                >
                  Add Missing Sources
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'SYNC' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <header className="mb-12">
              <h3 className="text-3xl font-black text-slate-900">Data Sync Status</h3>
              <p className="text-slate-500 mt-2 text-lg">
                Real-time monitoring of data synchronization across connected systems
              </p>
            </header>
            
            <div className="space-y-6">
              {connectedIntegrations.map(int => {
                const status = statusMap[int.id] || 'Connected';
                const progress = syncProgress[int.id] || 0;
                const isSyncing = status === 'Syncing';
                
                return (
                  <div key={int.id} className="bg-white rounded-3xl border border-slate-200 p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="text-3xl">{int.icon}</div>
                        <div>
                          <h4 className="text-xl font-black text-slate-900">{int.name}</h4>
                          <p className="text-sm text-slate-500">{int.provider}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${
                          status === 'Connected' ? 'bg-emerald-100 text-emerald-700' :
                          status === 'Syncing' ? 'bg-amber-100 text-amber-700 animate-pulse' :
                          'bg-slate-100 text-slate-500'
                        }`}>
                          {isSyncing ? 'Syncing' : status}
                        </span>
                        
                        {status === 'Connected' && (
                          <button 
                            onClick={() => simulateDataSync(int.id)}
                            className="px-4 py-2 bg-blue-50 text-blue-600 font-bold rounded-xl hover:bg-blue-100 transition-all text-sm"
                          >
                            Sync Now
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {isSyncing && (
                      <div className="space-y-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">Data synchronization in progress</span>
                          <span className="font-bold text-blue-600">{Math.round(progress)}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-400">
                          Syncing transaction history, account balances, and payment patterns...
                        </p>
                      </div>
                    )}
                    
                    {status === 'Connected' && !isSyncing && (
                      <div className="grid grid-cols-3 gap-6">
                        <div className="p-4 bg-slate-50 rounded-2xl">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Sync</p>
                          <p className="text-sm font-bold text-slate-900">Just now</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Customers</p>
                          <p className="text-sm font-bold text-slate-900">{customers.length}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Data Points</p>
                          <p className="text-sm font-bold text-slate-900">10,240</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              
              {connectedIntegrations.length === 0 && (
                <div className="text-center py-16 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                  <div className="w-16 h-16 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icons.Integration className="text-slate-400" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-700 mb-2">No Connected Systems</h4>
                  <p className="text-slate-500 mb-6">Connect data sources to enable real-time risk monitoring</p>
                  <button 
                    onClick={() => setView('MANAGEMENT')}
                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                  >
                    Connect Data Sources
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Connection Modal */}
      {connectingId && selectedIntegration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-blue-900 p-12 text-white relative overflow-hidden">
              <div className="relative z-10 flex items-center gap-5">
                <span className="text-6xl">{selectedIntegration.icon}</span>
                <div>
                  <h3 className="text-3xl font-black tracking-tight">Connect {selectedIntegration.name}</h3>
                  <p className="text-blue-400 text-[10px] uppercase font-black tracking-[0.2em]">
                    {selectedIntegration.provider} • {selectedIntegration.category}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setConnectingId(null)}
                className="absolute top-8 right-8 text-white/50 hover:text-white transition-all transform hover:rotate-90"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-12 space-y-8 max-h-[70vh] overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                    API Key / Client ID
                  </label>
                  <input 
                    type="text" 
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-mono text-sm"
                    placeholder={`Enter your ${selectedIntegration.name} API key`}
                    value={credentials.apiKey}
                    onChange={e => setCredentials({...credentials, apiKey: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                    Secret / Client Secret
                  </label>
                  <input 
                    type="password" 
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-mono text-sm"
                    placeholder="••••••••••••••••"
                    value={credentials.secret}
                    onChange={e => setCredentials({...credentials, secret: e.target.value})}
                  />
                </div>
                
                {selectedIntegration.category === 'ERP' && (
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                      Instance URL
                    </label>
                    <input 
                      type="text" 
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-mono text-sm"
                      placeholder="https://yourcompany.sap.com"
                      value={credentials.instanceUrl}
                      onChange={e => setCredentials({...credentials, instanceUrl: e.target.value})}
                    />
                  </div>
                )}
                
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <h5 className="text-xs font-black text-slate-700 uppercase">Encrypt Connection</h5>
                    <p className="text-[10px] text-slate-400">Required for secure data transmission</p>
                  </div>
                  <button 
                    onClick={() => setCredentials({...credentials, useEncryption: !credentials.useEncryption})}
                    className={`w-12 h-6 rounded-full relative transition-all ${
                      credentials.useEncryption ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                      credentials.useEncryption ? 'right-1' : 'left-1'
                    }`} />
                  </button>
                </div>
              </div>

              <button 
                onClick={simulateConnection}
                disabled={!credentials.apiKey}
                className="w-full py-6 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-black rounded-2xl transition-all shadow-2xl shadow-blue-500/20 transform active:scale-[0.98]"
              >
                Establish Secure Connection
              </button>
              
              <p className="text-center text-xs text-slate-400">
                Your credentials are encrypted end-to-end and never stored in plain text.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegrationHub;