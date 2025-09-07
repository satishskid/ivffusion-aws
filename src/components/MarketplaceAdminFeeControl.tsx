
import React, { useState, useEffect } from 'react';
import { FeeSettings, FeeBasis, FeeSetting } from '../types';

interface MarketplaceAdminFeeControlProps {
  initialFees: FeeSettings;
  onSave: (newFees: FeeSettings) => void;
  onBack: () => void;
}

const FeeInputCard: React.FC<{
  title: string;
  feeSetting: FeeSetting;
  onUpdate: (updatedSetting: FeeSetting) => void;
}> = ({ title, feeSetting, onUpdate }) => {
  const isPercentage = feeSetting.basis === FeeBasis.PERCENTAGE;

  return (
    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
      <h3 className="text-md font-semibold text-slate-700 mb-3">{title}</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Fee Basis</label>
          <select
            value={feeSetting.basis}
            onChange={(e) => {
              const newBasis = e.target.value as FeeBasis;
              const newMaxCap = newBasis === FeeBasis.FIXED ? undefined : feeSetting.maxCap ?? 150;
              onUpdate({ ...feeSetting, basis: newBasis, maxCap: newMaxCap });
            }}
            className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
          >
            <option value={FeeBasis.FIXED}>Fixed Amount</option>
            <option value={FeeBasis.PERCENTAGE}>Percentage</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Value ({isPercentage ? '%' : '₹'})
          </label>
          <input
            type="number"
            value={feeSetting.value}
            onChange={(e) => onUpdate({ ...feeSetting, value: Number(e.target.value) })}
            className="w-full p-2 border border-slate-300 rounded-md text-sm"
            step={isPercentage ? '0.1' : '1'}
            min="0"
          />
        </div>
      </div>
      {isPercentage && (
        <div className="mt-3">
          <label className="block text-xs font-medium text-slate-600 mb-1">Max Cap (₹)</label>
          <input
            type="number"
            value={feeSetting.maxCap ?? ''}
            onChange={(e) => onUpdate({ ...feeSetting, maxCap: Number(e.target.value) })}
            className="w-full p-2 border border-slate-300 rounded-md text-sm"
            placeholder="e.g., 150"
            min="0"
          />
        </div>
      )}
    </div>
  );
};


const MarketplaceAdminFeeControl: React.FC<MarketplaceAdminFeeControlProps> = ({ initialFees, onSave, onBack }) => {
  const [fees, setFees] = useState<FeeSettings>(initialFees);

  useEffect(() => {
    setFees(initialFees);
  }, [initialFees]);

  const handleUpdate = (feeType: keyof FeeSettings, updatedSetting: FeeSetting) => {
    setFees(prev => ({
      ...prev,
      [feeType]: updatedSetting,
    }));
  };

  const handleSaveChanges = () => {
    onSave(fees);
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-2xl mx-auto">
      <div className="flex justify-start mb-6">
        <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Admin Dashboard
        </button>
      </div>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Ecosystem Fee Management</h2>
        <p className="text-sm text-slate-500 mb-6">
          Define the B2B charges for transactions facilitated by the HeOS platform.
        </p>
      </div>

      <div className="space-y-4 bg-slate-50 p-4 rounded-lg">
        <FeeInputCard
          title="Consultation Referral Fee"
          feeSetting={fees.consultation}
          onUpdate={(s) => handleUpdate('consultation', s)}
        />
        <FeeInputCard
          title="Lab Referral Fee"
          feeSetting={fees.lab}
          onUpdate={(s) => handleUpdate('lab', s)}
        />
        <FeeInputCard
          title="Pharmacy New Prescription Fee"
          feeSetting={fees.pharmacyNew}
          onUpdate={(s) => handleUpdate('pharmacyNew', s)}
        />
        <FeeInputCard
          title="Pharmacy Refill Fee"
          feeSetting={fees.pharmacyRefill}
          onUpdate={(s) => handleUpdate('pharmacyRefill', s)}
        />
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSaveChanges}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors shadow hover:shadow-md"
        >
          Save Changes
        </button>
      </div>
      <p className="text-xs text-slate-400 mt-6 text-center">
        Changes saved here are applied to the application's state and would be persisted via an API call in a production environment.
      </p>
    </div>
  );
};

export default MarketplaceAdminFeeControl;
