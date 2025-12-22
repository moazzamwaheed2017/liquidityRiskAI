import React from 'react';
import { CorporateCustomer } from '../types';

interface Props {
  customers: CorporateCustomer[];
}

const RiskReports: React.FC<Props> = ({ customers }) => {
  const atRisk = customers.filter(c => c.riskRating === 'High');

  return (
    <div className="bg-white p-8 rounded-2xl border border-slate-100">
      <h1 className="text-2xl font-bold mb-6">Risk Reports</h1>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm text-slate-500">Total Customers</p>
          <p className="text-xl font-bold">{customers.length}</p>
        </div>

        <div className="p-4 bg-amber-50 rounded-xl">
          <p className="text-sm text-amber-700">High Risk</p>
          <p className="text-xl font-bold">{atRisk.length}</p>
        </div>

        <div className="p-4 bg-blue-50 rounded-xl">
          <p className="text-sm text-blue-700">Avg Stress Probability</p>
          <p className="text-xl font-bold">
            {Math.round(
              customers.reduce((a, b) => a + b.stressProbability, 0) /
              customers.length
            )}%
          </p>
        </div>
      </div>
    </div>
  );
};

export default RiskReports;
