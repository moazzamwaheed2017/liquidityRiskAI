import React, { useState } from 'react';
import { Icons } from '../constants';
import { Bank } from '../types';

interface BankSetupProps {
  domain: string;
  onComplete: (bank: Bank) => void;
}

const BankSetup: React.FC<BankSetupProps> = ({ domain, onComplete }) => {
  const [step, setStep] = useState(1);
  const [bankData, setBankData] = useState<Bank>({
    name: '',
    regions: [],
    customerSegments: [],
    totalPortfolio: 0,
  });

  const regions = [
    'North America',
    'Europe',
    'Asia Pacific',
    'Middle East & Africa',
    'Latin America',
    'Multiple Regions'
  ];

  const customerSegments = [
    'Small & Medium Enterprises (SMEs)',
    'Mid-Market Corporations',
    'Large Corporates',
    'Public Sector',
    'Financial Institutions',
    'Specialized Industries',
    'Startups & Growth Companies'
  ];

  const portfolioSizes = [
    { label: 'Small Portfolio (< $100M)', value: 50000000 },
    { label: 'Medium Portfolio ($100M - $1B)', value: 500000000 },
    { label: 'Large Portfolio ($1B - $10B)', value: 5000000000 },
    { label: 'Major Portfolio (> $10B)', value: 10000000000 }
  ];

  const handleRegionToggle = (region: string) => {
    setBankData(prev => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter(r => r !== region)
        : [...prev.regions, region]
    }));
  };

  const handleSegmentToggle = (segment: string) => {
    setBankData(prev => ({
      ...prev,
      customerSegments: prev.customerSegments.includes(segment)
        ? prev.customerSegments.filter(s => s !== segment)
        : [...prev.customerSegments, segment]
    }));
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      onComplete(bankData);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-slate-50">
      <div className="max-w-2xl w-full">
        {/* Progress bar */}
        <div className="flex items-center gap-4 mb-8 px-4">
          <div className={`flex-1 h-2 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
          <div className={`flex-1 h-2 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
          <div className={`flex-1 h-2 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 p-10">
          {step === 1 ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <Icons.Shield className="text-blue-600" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900">Bank Profile Setup</h1>
                    <p className="text-slate-500 mt-1">Configure your bank's settings for CashFlowAI</p>
                  </div>
                </div>
              </header>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 tracking-wide uppercase">Bank Legal Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="e.g. NextGen Commercial Bank"
                    value={bankData.name}
                    onChange={(e) => setBankData({ ...bankData, name: e.target.value })}
                  />
                  <p className="mt-2 text-xs text-slate-400">This name will appear on all risk reports and dashboards.</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 tracking-wide uppercase">Email Domain</label>
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-900">Detected from registration</p>
                      <p className="text-lg font-bold text-blue-700">{domain}</p>
                    </div>
                    <div className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                      Verified Domain
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-200">
                  <h3 className="text-sm font-bold text-slate-700 mb-3">Platform Capabilities</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                        <Icons.Check />
                      </div>
                      <span className="text-sm text-slate-700">60-90 day cash flow stress prediction</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                        <Icons.Check />
                      </div>
                      <span className="text-sm text-slate-700">Explainable AI risk factors</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                        <Icons.Check />
                      </div>
                      <span className="text-sm text-slate-700">Multi-data source integration</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : step === 2 ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="mb-10">
                <div className="flex items-center gap-2 mb-2">
                   <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                   <h2 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Geographic Coverage</h2>
                </div>
                <h1 className="text-3xl font-bold text-slate-900">Operating Regions</h1>
                <p className="text-slate-500 mt-2">Select regions where your bank serves corporate customers.</p>
              </header>

              <div className="space-y-4">
                {regions.map((region) => (
                  <button
                    key={region}
                    onClick={() => handleRegionToggle(region)}
                    className={`w-full p-6 rounded-2xl border-2 transition-all text-left group ${
                      bankData.regions.includes(region)
                        ? 'border-blue-600 bg-blue-50 shadow-md ring-4 ring-blue-500/10'
                        : 'border-slate-100 hover:border-blue-300 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-lg font-bold ${bankData.regions.includes(region) ? 'text-blue-900' : 'text-slate-900'}`}>
                        {region}
                      </span>
                      {bankData.regions.includes(region) && (
                        <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center animate-in zoom-in duration-300">
                          <Icons.Check />
                        </div>
                      )}
                    </div>
                    {bankData.regions.includes(region) && (
                       <div className="absolute top-0 right-0 w-16 h-16 bg-blue-600/5 -mr-8 -mt-8 rounded-full blur-2xl" />
                    )}
                  </button>
                ))}
              </div>

              {bankData.regions.length > 0 && (
                <div className="mt-8 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 animate-in fade-in duration-300">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center">
                      {bankData.regions.length}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-emerald-800">Regions Selected</p>
                      <p className="text-xs text-emerald-600">{bankData.regions.join(', ')}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="mb-10">
                <div className="flex items-center gap-2 mb-2">
                   <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                   <h2 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Portfolio Configuration</h2>
                </div>
                <h1 className="text-3xl font-bold text-slate-900">Customer Segments & Scale</h1>
                <p className="text-slate-500 mt-2">Define your target corporate customer segments.</p>
              </header>

              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-4 tracking-wide uppercase">Primary Customer Segments</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {customerSegments.map((segment) => (
                      <button
                        key={segment}
                        onClick={() => handleSegmentToggle(segment)}
                        className={`p-4 rounded-xl border transition-all text-left ${
                          bankData.customerSegments.includes(segment)
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-slate-200 hover:border-blue-300 bg-white text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                            bankData.customerSegments.includes(segment)
                              ? 'bg-blue-500 border-blue-500'
                              : 'border-slate-300'
                          }`}>
                            {bankData.customerSegments.includes(segment) && (
                              <Icons.Check className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <span className="text-sm font-medium">{segment}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-4 tracking-wide uppercase">Total Corporate Portfolio Size</h3>
                  <div className="space-y-3">
                    {portfolioSizes.map((size) => (
                      <button
                        key={size.label}
                        onClick={() => setBankData({ ...bankData, totalPortfolio: size.value })}
                        className={`w-full p-5 rounded-2xl border-2 transition-all text-left ${
                          bankData.totalPortfolio === size.value
                            ? 'border-blue-600 bg-blue-50 shadow-md'
                            : 'border-slate-100 hover:border-blue-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className={`font-bold ${bankData.totalPortfolio === size.value ? 'text-blue-900' : 'text-slate-900'}`}>
                              {size.label}
                            </p>
                            <p className="text-sm text-slate-500 mt-1">Approx. {Math.round(size.value / 1000000)}M in corporate loans</p>
                          </div>
                          {bankData.totalPortfolio === size.value && (
                            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center">
                              <Icons.Check />
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {bankData.customerSegments.length > 0 && bankData.totalPortfolio > 0 && (
                  <div className="mt-8 p-6 bg-blue-900 rounded-2xl text-white">
                    <h4 className="text-lg font-bold mb-2">Ready to Configure</h4>
                    <p className="text-blue-200 text-sm">
                      {bankData.name} will analyze {bankData.customerSegments.length} customer segments across{' '}
                      {bankData.regions.length} regions with an estimated portfolio of ${Math.round(bankData.totalPortfolio / 1000000)}M.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-12 flex gap-4">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 py-4 text-slate-500 font-bold hover:text-slate-700 transition-colors"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={
                (step === 1 && !bankData.name) ||
                (step === 2 && bankData.regions.length === 0) ||
                (step === 3 && (bankData.customerSegments.length === 0 || bankData.totalPortfolio === 0))
              }
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              {step === 1 ? 'Next: Select Regions' : 
               step === 2 ? 'Next: Configure Portfolio' : 
               'Complete Bank Setup'}
              {step < 3 && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>}
            </button>
          </div>
        </div>
        
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-white/50 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Step 1</p>
            <p className="text-sm font-semibold text-slate-700">Bank Profile</p>
          </div>
          <div className="p-4 bg-white/50 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Step 2</p>
            <p className="text-sm font-semibold text-slate-700">Geographic Setup</p>
          </div>
          <div className="p-4 bg-white/50 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Step 3</p>
            <p className="text-sm font-semibold text-slate-700">Portfolio Setup</p>
          </div>
        </div>

        <p className="text-center text-slate-400 text-xs mt-8">
          This configuration helps CashFlowAI optimize risk models for your specific banking context and regulatory environment.
        </p>
      </div>
    </div>
  );
};

export default BankSetup;