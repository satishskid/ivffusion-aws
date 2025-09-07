
import React from 'react';

interface MarketplaceAdminDashboardProps {
  onNavigateToFees: () => void;
  onNavigateToSubscriptions: () => void;
  onNavigateToLedger: () => void;
  onBackToMainWelcome: () => void;
}

const MarketplaceAdminDashboard: React.FC<MarketplaceAdminDashboardProps> = ({ onNavigateToFees, onNavigateToSubscriptions, onNavigateToLedger, onBackToMainWelcome }) => {
  const adminTools = [
    {
      title: "Ecosystem Fee Management",
      description: "Set and adjust B2B fees for referrals and transactions within the network.",
      action: onNavigateToFees,
      icon: "M10 3.25a.75.75 0 01.75.75v.038l.044.02a1.875 1.875 0 011.563 2.658l-.02.043-.044.088a.75.75 0 01-1.286-.648A.375.375 0 0010.75 6.25V5.5a.75.75 0 01-.75-.75V3.25zM6.5 6.5a.75.75 0 00-1.42.455 1.875 1.875 0 01-2.935 1.348l-.06-.051a.75.75 0 00-1.012 1.103l.052.06c1.695 1.467 4.22 1.32 5.755-.398.786-.88.94-2.074.44-3.088l-.057-.116A.75.75 0 006.5 6.5zm6.526 1.78a.75.75 0 01-1.06 1.06l-1.06-1.06a.75.75 0 011.06-1.06l1.06 1.06zM20 12.5a.75.75 0 01-.75-.75 7.5 7.5 0 00-14.416-2.52.75.75 0 01-1.488-.228A9 9 0 0120 11.75a.75.75 0 010 1.5z",
    },
    {
      title: "Provider Subscription Tiers",
      description: "View and manage the subscription models offered to providers on the platform.",
      action: onNavigateToSubscriptions,
      icon: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
    },
    {
      title: "Transaction Ledger",
      description: "View a log of all B2B transactions and platform fees generated within the ecosystem.",
      action: onNavigateToLedger,
      icon: "M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.75A.75.75 0 013 4.5h.75m0 0h.75A.75.75 0 015.25 6v.75m0 0v.75a.75.75 0 01-.75.75h-.75m0 0H3.75A.75.75 0 013 7.5v-.75m0 0h.75m9 12l-3-3m0 0l-3 3m3-3v12.75m0-12.75l3 3m-3-3l-3 3",
    }
  ];

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-4xl mx-auto">
      <div className="flex justify-start mb-6">
        <button onClick={onBackToMainWelcome} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Main Welcome
        </button>
      </div>
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-800 mb-4">Marketplace Admin Portal</h2>
        <p className="text-slate-600 mb-8 max-w-xl mx-auto">
          Manage the Healthcare-Ecosystem-as-a-Service (HeOS) platform. Control B2B fees, manage provider tiers, and oversee network operations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {adminTools.map((tool) => (
          <button
            key={tool.title}
            onClick={tool.action}
            className="bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 p-6 rounded-lg text-center transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 mx-auto mb-3 text-blue-600">
                <path fillRule="evenodd" d={tool.icon} clipRule="evenodd" />
            </svg>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">{tool.title}</h3>
            <p className="text-xs text-slate-500">{tool.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MarketplaceAdminDashboard;
