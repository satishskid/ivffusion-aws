
import React from 'react';
import { SubscriptionTier } from '../types';

interface ProviderSubscriptionTiersProps {
  onBack: () => void;
}

const tiers: SubscriptionTier[] = [
  {
    name: 'Arogya Starter',
    audience: 'Solo doctors, small clinics, labs & pharmacies',
    price: '₹999 / month',
    features: [
      'Marketplace Listing',
      'UPI Payment Integration',
      'Ultra-Lite AI Tier',
      'Core EMR/PHR System',
      'Basic Analytics',
    ],
  },
  {
    name: 'Arogya Pro',
    audience: 'Group practices, medium-sized nursing homes',
    price: '₹2,499 / month',
    features: [
      'All Starter features',
      'Pro-Lite AI Tier (Med-Gemma 7B)',
      'Proactive Lab Suggestions',
      'Asynchronous Refills',
      'Advanced Analytics',
    ],
    isPopular: true,
  },
  {
    name: 'Arogya Enterprise',
    audience: 'Hospital chains, large diagnostic networks',
    price: 'Custom Pricing',
    features: [
      'All Pro features',
      'Custom Integrations',
      'Full API access',
      'Dedicated Support',
      'On-premise options',
    ],
  },
];

const ProviderSubscriptionTiers: React.FC<ProviderSubscriptionTiersProps> = ({ onBack }) => {
  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-5xl mx-auto">
      <div className="flex justify-start mb-6">
        <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Admin Dashboard
        </button>
      </div>
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">HeOS for Providers</h2>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Flexible subscription plans designed to empower every healthcare provider in our ecosystem, from solo practitioners to large hospital networks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`rounded-lg p-6 flex flex-col border ${
              tier.isPopular ? 'border-blue-500 shadow-lg relative' : 'border-slate-200 bg-slate-50'
            }`}
          >
            {tier.isPopular && (
              <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                MOST POPULAR
              </div>
            )}
            <h3 className="text-xl font-semibold text-slate-800 text-center">{tier.name}</h3>
            <p className="text-sm text-slate-500 text-center mt-1 h-10">{tier.audience}</p>
            <div className="text-center my-6">
              <span className="text-4xl font-bold text-slate-900">{tier.price.split(' ')[0]}</span>
              {tier.price.includes(' / ') && (
                <span className="text-slate-500"> / {tier.price.split(' / ')[1]}</span>
              )}
            </div>
            <ul className="space-y-3 text-sm flex-grow">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-start">
                  <svg
                    className="w-5 h-5 text-green-500 mr-2 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <button
                className={`w-full font-semibold py-3 px-4 rounded-lg transition-colors text-center ${
                  tier.isPopular
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-white hover:bg-slate-100 text-blue-600 border border-blue-600'
                }`}
              >
                {tier.price === 'Custom Pricing' ? 'Contact Sales' : 'Choose Plan'}
              </button>
            </div>
          </div>
        ))}
      </div>
       <p className="text-xs text-slate-400 mt-8 text-center">
        Pricing and features are indicative and for demonstration purposes only.
      </p>
    </div>
  );
};

export default ProviderSubscriptionTiers;
