
import React from 'react';
import { Transaction } from '../types';

interface MarketplaceAdminLedgerProps {
  transactions: Transaction[];
  onBack: () => void;
}

const MarketplaceAdminLedger: React.FC<MarketplaceAdminLedgerProps> = ({ transactions, onBack }) => {
  const formatCurrency = (amount: number | undefined) => {
    if (typeof amount === 'undefined') return 'N/A';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-4xl mx-auto">
      <div className="flex justify-start mb-6">
        <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Admin Dashboard
        </button>
      </div>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Transaction Ledger</h2>
        <p className="text-sm text-slate-500 mb-6">
          A log of all B2B platform fees generated across the ecosystem.
        </p>
      </div>

      <div className="max-h-[60vh] overflow-y-auto custom-scrollbar border border-slate-200 rounded-lg">
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="text-xs text-slate-700 uppercase bg-slate-100 sticky top-0">
            <tr>
              <th scope="col" className="px-6 py-3">Timestamp</th>
              <th scope="col" className="px-6 py-3">Type</th>
              <th scope="col" className="px-6 py-3">Charged Provider</th>
              <th scope="col" className="px-6 py-3 text-right">Fee (INR)</th>
              <th scope="col" className="px-6 py-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-slate-500">No transactions have been logged yet.</td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="bg-white border-b hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                    {new Date(tx.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">{tx.type}</td>
                  <td className="px-6 py-4">{tx.chargedProviderName}</td>
                  <td className="px-6 py-4 font-semibold text-right">{formatCurrency(tx.feeCalculated)}</td>
                  <td className="px-6 py-4 text-xs">{tx.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-400 mt-6 text-center">
        This ledger is stored in your browser's local storage for demonstration purposes.
      </p>
    </div>
  );
};

export default MarketplaceAdminLedger;
