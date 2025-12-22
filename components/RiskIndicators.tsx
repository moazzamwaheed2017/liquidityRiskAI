import React from 'react';
import { CorporateCustomer } from '../types';

interface Props {
  customers: CorporateCustomer[];
}

const RiskIndicators: React.FC<Props> = ({ customers }) => {
  return (
    <div className="bg-white p-8 rounded-2xl border border-slate-100">
      <h1 className="text-2xl font-bold mb-6">Risk Indicators</h1>

      {customers.map(customer => (
        <div
          key={customer.id}
          className="mb-4 p-4 rounded-xl bg-slate-50 border"
        >
          <h3 className="font-bold">{customer.name}</h3>

          {customer.keyRiskFactors.length === 0 ? (
            <p className="text-sm text-slate-500">No active risk indicators</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {customer.keyRiskFactors.map(rf => (
                <li key={rf.id} className="text-sm">
                  <span className="font-semibold">{rf.indicatorId}:</span>{' '}
                  {rf.description}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
};

export default RiskIndicators;
