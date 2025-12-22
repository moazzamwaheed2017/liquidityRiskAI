// Create a new file: components/UploadCSV.tsx
import React, { useState, useEffect } from 'react';
import { Icons, INDUSTRIES, CUSTOMER_SIZES } from '../constants';
import { CorporateCustomer } from '../types';
import { CSVParserService } from '../services/csvParserService';

interface UploadCSVProps {
  user: any;
  onComplete?: (customers: CorporateCustomer[]) => void;
}

const UploadCSV: React.FC<UploadCSVProps> = ({ user, onComplete }) => {
  const [mode, setMode] = useState<'UPLOAD' | 'MANUAL' | 'REVIEW'>('UPLOAD');
  const [customers, setCustomers] = useState<CorporateCustomer[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newCustomer, setNewCustomer] = useState<Partial<CorporateCustomer>>({
    name: '',
    industry: '',
    size: '',
    totalExposure: 0,
    relationshipStartDate: new Date().toISOString().split('T')[0],
  });

  // Pre-populated sample customers for demo
  const sampleCustomers: CorporateCustomer[] = [
    {
        id: 'sample-1',
        name: 'TechFlow Solutions Inc.',
        industry: 'Technology/SaaS',
        size: 'Small ($1M-$10M revenue)',
        relationshipStartDate: '2023-01-15',
        totalExposure: 1500000,
        riskRating: 'Medium',
        predictedLiquidityStatus: 'Healthy',
        stressProbability: 25,
        daysToPotentialStress: 120,
        lastAssessmentDate: new Date().toISOString(),
        keyRiskFactors: [],
        ragScore: 75,
        ragInsights: [],
        ragConfidence: 0
    },
    {
        id: 'sample-2',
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
        keyRiskFactors: [],
        ragScore: 60,
        ragInsights: [],
        ragConfidence: 0
    },
    {
        id: 'sample-3',
        name: 'GreenEnergy Utilities',
        industry: 'Energy',
        size: 'Large ($50M-$250M revenue)',
        relationshipStartDate: '2021-11-05',
        totalExposure: 8000000,
        riskRating: 'Low',
        predictedLiquidityStatus: 'Healthy',
        stressProbability: 15,
        daysToPotentialStress: 180,
        lastAssessmentDate: new Date().toISOString(),
        keyRiskFactors: [],
        ragScore: 85,
        ragInsights: [],
        ragConfidence: 0
    }
  ];

  useEffect(() => {
    // Load any existing customers from localStorage
    const savedCustomers = localStorage.getItem('cashflow_customers');
    if (savedCustomers) {
      setCustomers(JSON.parse(savedCustomers));
    }
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setIsProcessing(true);
      
      try {
        const text = await file.text();
        
        // Check if the file has content
        if (!text || text.trim().length === 0) {
          throw new Error('CSV file is empty');
        }
        
        const parsedCustomers = CSVParserService.parseCustomerCSV(text);
        
        if (parsedCustomers.length > 0) {
          const updatedCustomers = [...customers, ...parsedCustomers];
          setCustomers(updatedCustomers);
          localStorage.setItem('cashflow_customers', JSON.stringify(updatedCustomers));
          
          // Also store the raw CSV data for transaction parsing later
          localStorage.setItem('cashflow_csv_data', text);
          
          setIsProcessing(false);
          setMode('REVIEW');
          
          // Show success message
          alert(`Successfully imported ${parsedCustomers.length} customers from CSV`);
        } else {
          // Show more helpful error message
          const lines = text.split('\n').filter(line => line.trim().length > 0);
          if (lines.length > 0) {
            const headers = lines[0].split(',').map(h => h.trim());
            throw new Error(
              `No valid customers found. CSV should have headers like: Company Name, Industry, Company Size, Total Exposure ($). ` +
              `Found headers: ${headers.join(', ')}`
            );
          } else {
            throw new Error('CSV file appears to be empty or improperly formatted');
          }
        }
      } catch (error) {
        console.error('CSV parsing failed:', error);
        setIsProcessing(false);
        
        // More user-friendly error message
        alert(
          `Failed to parse CSV file: ${error.message}\n\n` +
          `Expected format:\n` +
          `- Column headers should include: "Company Name", "Industry", "Company Size", "Total Exposure ($)"\n` +
          `- Use comma-separated values (CSV format)\n` +
          `- Example row: "Acme Corp,Technology/SaaS,Medium ($10M-$50M revenue),5000000"`
        );
      }
    }
  };

  const handleAddManualCustomer = () => {
    if (!newCustomer.name || !newCustomer.industry || !newCustomer.size || !newCustomer.totalExposure) {
      alert('Please fill in all required fields');
      return;
    }

    const customer: CorporateCustomer = {
        id: `cust-${Date.now()}`,
        name: newCustomer.name!,
        industry: newCustomer.industry!,
        size: newCustomer.size!,
        relationshipStartDate: newCustomer.relationshipStartDate!,
        totalExposure: newCustomer.totalExposure!,
        riskRating: 'Low',
        predictedLiquidityStatus: 'Healthy',
        stressProbability: 20,
        daysToPotentialStress: 90,
        lastAssessmentDate: new Date().toISOString(),
        keyRiskFactors: [],
        ragScore: 75,
        ragInsights: [],
        ragConfidence: 0
    };

    const updatedCustomers = [...customers, customer];
    setCustomers(updatedCustomers);
    localStorage.setItem('cashflow_customers', JSON.stringify(updatedCustomers));
    
    // Reset form
    setNewCustomer({
      name: '',
      industry: '',
      size: '',
      totalExposure: 0,
      relationshipStartDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleRemoveCustomer = (id: string) => {
    const updatedCustomers = customers.filter(c => c.id !== id);
    setCustomers(updatedCustomers);
    localStorage.setItem('cashflow_customers', JSON.stringify(updatedCustomers));
  };

  const handleSaveAndContinue = () => {
    if (customers.length === 0) {
      alert('Please add at least one customer to continue');
      return;
    }
    
    if (onComplete) {
      onComplete(customers);
    } else {
      // Just save to localStorage and show success message
      localStorage.setItem('cashflow_customers', JSON.stringify(customers));
      alert(`${customers.length} customers saved successfully!`);
    }
  };

  const portfolioSummary = {
    totalCustomers: customers.length,
    totalExposure: customers.reduce((sum, c) => sum + c.totalExposure, 0),
    avgExposure: customers.length > 0 ? customers.reduce((sum, c) => sum + c.totalExposure, 0) / customers.length : 0,
    industries: Array.from(new Set(customers.map(c => c.industry))),
    sizeDistribution: customers.reduce((acc: Record<string, number>, c) => {
      acc[c.size] = (acc[c.size] || 0) + 1;
      return acc;
    }, {})
  };

  return (
    <div className="space-y-8">
      {/* Header - Simplified for sidebar navigation */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Upload Corporate Customers</h1>
          <p className="text-slate-600">Import or manually add corporate customers to your portfolio</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold text-slate-700">
            {customers.length} customers • ${(portfolioSummary.totalExposure / 1000000).toFixed(1)}M total exposure
          </span>
          {customers.length > 0 && (
            <button 
              onClick={handleSaveAndContinue}
              className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
            >
              Save Portfolio
            </button>
          )}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Import Method</h3>
            <p className="text-slate-500">Choose how to add corporate customers</p>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setMode('UPLOAD')}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'UPLOAD' ? 'bg-white shadow-md text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Bulk Upload
            </button>
            <button 
              onClick={() => setMode('MANUAL')}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'MANUAL' ? 'bg-white shadow-md text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Manual Entry
            </button>
            <button 
              onClick={() => setMode('REVIEW')}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'REVIEW' ? 'bg-white shadow-md text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Review ({customers.length})
            </button>
          </div>
        </div>

        {mode === 'UPLOAD' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="border-2 border-dashed border-blue-200 rounded-2xl p-8 text-center bg-blue-50/30">
              {isProcessing ? (
                <div className="py-8">
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <h4 className="text-lg font-bold text-slate-900 mb-2">Processing Upload</h4>
                  <p className="text-slate-500">Analyzing customer data and extracting financial metrics...</p>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mb-3">Upload Corporate Customer List</h4>
                  <p className="text-slate-500 mb-6 max-w-lg mx-auto">
                    Upload a CSV file with your corporate customer data
                  </p>
                  
                  <input
                    type="file"
                    id="customer-upload"
                    className="hidden"
                    accept=".csv"
                    onChange={handleFileUpload}
                  />
                  <label 
                    htmlFor="customer-upload"
                    className="inline-block px-6 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-all cursor-pointer"
                  >
                    Choose CSV File
                  </label>
                  
                  <div className="mt-6 p-4 bg-white rounded-xl border border-slate-200 max-w-lg mx-auto">
                    <h5 className="font-bold text-slate-900 mb-2">Expected Format</h5>
                    <div className="text-left space-y-1">
                      <div className="flex items-center gap-2">
                        <Icons.Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-xs text-slate-600">Company Name, Industry, Company Size, Total Exposure ($)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icons.Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-xs text-slate-600">First row should contain column headers</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
            
            <div className="mt-6 flex justify-center">
              <button 
                onClick={() => {
                  setCustomers(sampleCustomers);
                  localStorage.setItem('cashflow_customers', JSON.stringify(sampleCustomers));
                  setMode('REVIEW');
                }}
                className="px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all"
              >
                Use Sample Data
              </button>
            </div>
          </div>
        )}

        {mode === 'MANUAL' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Add Customer Form */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <h4 className="text-lg font-bold text-slate-900 mb-4">Add New Customer</h4>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Company Name *</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Acme Corporation"
                      value={newCustomer.name}
                      onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Industry *</label>
                      <select
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        value={newCustomer.industry}
                        onChange={(e) => setNewCustomer({...newCustomer, industry: e.target.value})}
                      >
                        <option value="">Select Industry</option>
                        {INDUSTRIES.map(ind => (
                          <option key={ind} value={ind}>{ind}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Company Size *</label>
                      <select
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        value={newCustomer.size}
                        onChange={(e) => setNewCustomer({...newCustomer, size: e.target.value})}
                      >
                        <option value="">Select Size</option>
                        {CUSTOMER_SIZES.map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Total Exposure ($) *</label>
                      <input
                        type="number"
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="5000000"
                        value={newCustomer.totalExposure || ''}
                        onChange={(e) => setNewCustomer({...newCustomer, totalExposure: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Relationship Start Date</label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        value={newCustomer.relationshipStartDate}
                        onChange={(e) => setNewCustomer({...newCustomer, relationshipStartDate: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <button
                    onClick={handleAddManualCustomer}
                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Icons.Plus />
                    Add Customer
                  </button>
                </div>
              </div>
              
              {/* Quick Stats */}
              <div className="bg-blue-900 text-white rounded-2xl p-6">
                <h4 className="text-lg font-bold mb-4">Portfolio Stats</h4>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-blue-300 mb-1">Total Customers</p>
                    <p className="text-2xl font-black">{portfolioSummary.totalCustomers}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-blue-300 mb-1">Total Exposure</p>
                    <p className="text-2xl font-black">${(portfolioSummary.totalExposure / 1000000).toFixed(1)}M</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-blue-300 mb-1">Avg. Exposure</p>
                    <p className="text-2xl font-black">${(portfolioSummary.avgExposure / 1000).toFixed(0)}K</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === 'REVIEW' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="text-xl font-bold text-slate-900">Customer Portfolio</h4>
                <p className="text-slate-500">Review and edit your corporate customer list</p>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setMode('MANUAL')}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:border-blue-500 transition-all flex items-center gap-2"
                >
                  <Icons.Plus /> Add More
                </button>
              </div>
            </div>
            
            {customers.length > 0 ? (
              <>
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Company</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Industry</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Size</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Exposure</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map(customer => (
                        <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-bold text-slate-900">{customer.name}</p>
                              <p className="text-xs text-slate-500">ID: {customer.id}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">
                              {customer.industry}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm text-slate-700">{customer.size}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm font-bold text-slate-900">${(customer.totalExposure / 1000).toFixed(0)}K</p>
                          </td>
                          <td className="px-4 py-3">
                            <button 
                              onClick={() => handleRemoveCustomer(customer.id)}
                              className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg text-xs font-bold transition-colors"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Portfolio Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <Icons.Customer className="text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase">Customers</p>
                        <p className="text-xl font-bold text-slate-900">{portfolioSummary.totalCustomers}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Icons.Cash className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase">Total Exposure</p>
                        <p className="text-xl font-bold text-slate-900">${(portfolioSummary.totalExposure / 1000000).toFixed(1)}M</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                        <Icons.Chart className="text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase">Avg. Exposure</p>
                        <p className="text-xl font-bold text-slate-900">${(portfolioSummary.avgExposure / 1000).toFixed(0)}K</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <div className="w-12 h-12 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icons.Customer className="text-slate-400" />
                </div>
                <h4 className="text-lg font-bold text-slate-700 mb-2">No Customers Added Yet</h4>
                <p className="text-slate-500 mb-6">Add customers using bulk upload or manual entry</p>
                <button 
                  onClick={() => setMode('UPLOAD')}
                  className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                >
                  Add Customers Now
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadCSV;