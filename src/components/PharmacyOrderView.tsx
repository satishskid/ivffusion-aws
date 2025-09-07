
import React, { useState } from 'react';
import { Prescription, PatientProfile, Appointment, PharmacyInsights, Medication, TransactionType } from '../types';
import { getPharmacyInsights } from '../services/aiService';
import LoadingSpinner from './LoadingSpinner';
import { Icons } from '../constants';

interface PharmacyOrderViewProps {
  prescription: Prescription;
  patientProfile: PatientProfile;
  appointment: Appointment;
  onBack: () => void;
  onLogTransaction: (type: TransactionType, chargedProviderName: string, baseAmount?: number) => void;
}

const PharmacyOrderView: React.FC<PharmacyOrderViewProps> = ({ prescription, patientProfile, appointment, onBack, onLogTransaction }) => {
  const [isDispensed, setIsDispensed] = useState(false);
  const [insights, setInsights] = useState<PharmacyInsights | null>(null);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [errorInsights, setErrorInsights] = useState<string | null>(null);

  const handleDispense = () => {
    setIsDispensed(true);
    alert("Medications marked as (simulated) dispensed!");
  };

  const handleRequestRefill = () => {
    onLogTransaction(TransactionType.PHARMACY_REFILL, "Partner Pharmacy");
    alert("Refill requested and B2B transaction logged (simulated).");
  };
  
  const handleGetInsights = async () => {
    if (!prescription.medications || prescription.medications.length === 0) return;
    setIsLoadingInsights(true);
    setErrorInsights(null);
    setInsights(null);
    try {
        const result = await getPharmacyInsights(prescription.medications as Medication[]);
        if (result) {
        setInsights(result);
        } else {
        setErrorInsights("Could not retrieve AI insights at this time. Please try again later.");
        }
    } catch(err) {
        console.error(err);
        setErrorInsights("An error occurred while fetching insights.");
    }
    setIsLoadingInsights(false);
  };

  const prescriptionDate = new Date(appointment.dateTime).toLocaleDateString();

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800">Pharmacy Medication Order</h2>
        <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Consultation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 text-sm">
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <h3 className="font-semibold text-slate-700 mb-2">Patient Information</h3>
          <p><strong>Name:</strong> {patientProfile.name || 'N/A'}</p>
          <p><strong>Age:</strong> {patientProfile.age || 'N/A'}</p>
          <p><strong>Contact (Simulated):</strong> {patientProfile.name ? `${patientProfile.name.replace(/\s+/g, '.').toLowerCase()}@email.com` : 'N/A'}</p>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <h3 className="font-semibold text-slate-700 mb-2">Prescriber Information</h3>
          <p><strong>Doctor:</strong> {prescription.doctorName || appointment.clinic.doctorName || 'N/A'}</p>
          <p><strong>Clinic:</strong> {appointment.clinic.name}</p>
          <p><strong>Address:</strong> {prescription.clinicAddress || appointment.clinic.address}</p>
          <p><strong>License:</strong> {prescription.clinicLicense || appointment.clinic.clinicLicense || 'N/A'}</p>
          <p><strong>Date:</strong> {prescriptionDate}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold text-slate-700 mb-3">Medications to Dispense</h3>
        {prescription.medications && prescription.medications.length > 0 ? (
          <div className="space-y-3">
            {prescription.medications.map((med, index) => (
              <div key={index} className="p-4 border border-slate-200 rounded-lg bg-white shadow-sm">
                <p className="font-bold text-md text-blue-700">{med.name}</p>
                <p className="text-sm text-slate-600"><strong>Dosage:</strong> {med.dosage}</p>
                <p className="text-sm text-slate-600"><strong>Instructions:</strong> {med.instructions}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500">No medications listed on this prescription.</p>
        )}
      </div>
      
      {prescription.medications && prescription.medications.length > 0 && (
        <div className="p-4 bg-slate-100 rounded-lg border border-slate-300 mb-6">
            <h3 className="text-md font-semibold text-slate-700 flex items-center mb-3">
              <Icons.Sparkles className="w-5 h-5 mr-2 text-purple-600" /> AI Assistant <span className="text-xs font-normal text-slate-500 ml-1">(Powered by Groq)</span>
            </h3>
            {!insights && !isLoadingInsights && !errorInsights && (
                 <button onClick={handleGetInsights} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                    Check Interactions & Simplify for Patient
                </button>
            )}
            {isLoadingInsights && <LoadingSpinner size="sm" text="Getting insights..." />}
            {errorInsights && <p className="text-red-600 text-sm">{errorInsights}</p>}
            {insights && (
                <div className="space-y-3 text-sm">
                    <div>
                        <h4 className="font-semibold text-slate-600 mb-1">Simplified Summary for Patient:</h4>
                        <p className="p-2 bg-white rounded border border-slate-200">{insights.simplifiedSummary}</p>
                    </div>
                     <div>
                        <h4 className="font-semibold text-slate-600 mb-1">Potential Interactions (for pharmacist review):</h4>
                         {insights.interactions.length > 0 ? (
                            <ul className="list-disc list-inside p-2 bg-white rounded border border-slate-200 space-y-1">
                                {insights.interactions.map((item, index) => <li key={index}>{item}</li>)}
                            </ul>
                         ) : (
                            <p className="p-2 bg-white rounded border border-slate-200">No common interactions were flagged by the AI. Standard checks are still required.</p>
                         )}
                    </div>
                </div>
            )}
        </div>
      )}

      {prescription.medications && prescription.medications.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleDispense}
            disabled={isDispensed}
            className={`w-full sm:w-auto font-semibold py-2 px-6 rounded-lg transition-colors
              ${isDispensed 
                ? 'bg-green-500 text-white cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
          >
            {isDispensed ? 'Dispensed (Simulated)' : 'Mark as Dispensed'}
          </button>
          <button
            onClick={handleRequestRefill}
            className="w-full sm:w-auto font-semibold py-2 px-6 rounded-lg transition-colors bg-slate-200 hover:bg-slate-300 text-slate-700"
          >
            Request Refill (Simulated)
          </button>
        </div>
      )}
       <p className="text-xs text-slate-500 mt-8 text-center">
        This is a simulated view for demonstration purposes. Verify all information before dispensing. AI insights are for informational purposes and not a substitute for professional judgment.
      </p>
    </div>
  );
};

export default PharmacyOrderView;
