
import React, { useState } from 'react';
import { Prescription, PatientProfile, Appointment, LabTestExplanation, TestRecommendation } from '../types';
import { getLabTestExplanations } from '../services/aiService';
import LoadingSpinner from './LoadingSpinner';
import { Icons } from '../constants';

interface LabOrderViewProps {
  prescription: Prescription;
  patientProfile: PatientProfile;
  appointment: Appointment;
  onBack: () => void;
}

const LabOrderView: React.FC<LabOrderViewProps> = ({ prescription, patientProfile, appointment, onBack }) => {
  const [isProcessed, setIsProcessed] = useState(false);
  const [explanations, setExplanations] = useState<LabTestExplanation | null>(null);
  const [isLoadingExplanations, setIsLoadingExplanations] = useState(false);
  const [errorExplanations, setErrorExplanations] = useState<string | null>(null);


  const handleProcessOrder = () => {
    setIsProcessed(true);
    alert("Lab order marked as (simulated) processed!");
  };
  
  const handleGetExplanations = async () => {
    if (!prescription.tests || prescription.tests.length === 0) return;
    setIsLoadingExplanations(true);
    setErrorExplanations(null);
    setExplanations(null);
    try {
        const result = await getLabTestExplanations(prescription.tests as TestRecommendation[]);
        if (result) {
            setExplanations(result);
        } else {
            setErrorExplanations("Could not retrieve AI explanations at this time. Please try again later.");
        }
    } catch (err) {
        console.error(err);
        setErrorExplanations("An error occurred while fetching explanations.");
    }
    setIsLoadingExplanations(false);
  };

  const orderDate = new Date(appointment.dateTime).toLocaleDateString();

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800">Laboratory Test Order</h2>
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
          <p><strong>Patient ID (Simulated):</strong> PAT-{patientProfile.age}{patientProfile.name?.substring(0,3).toUpperCase() || '000'}</p>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <h3 className="font-semibold text-slate-700 mb-2">Requesting Clinician</h3>
          <p><strong>Doctor:</strong> {prescription.doctorName || appointment.clinic.doctorName || 'N/A'}</p>
          <p><strong>Clinic:</strong> {appointment.clinic.name}</p>
          <p><strong>Address:</strong> {prescription.clinicAddress || appointment.clinic.address}</p>
          <p><strong>Contact (Simulated):</strong> {appointment.clinic.name.replace(/\s+/g, '').toLowerCase()}@clinic.com</p>
          <p><strong>Order Date:</strong> {orderDate}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold text-slate-700 mb-3">Tests Requested</h3>
        {prescription.tests && prescription.tests.length > 0 ? (
          <div className="space-y-3">
            {prescription.tests.map((test, index) => (
              <div key={index} className="p-4 border border-slate-200 rounded-lg bg-white shadow-sm">
                <p className="font-bold text-md text-purple-700">{test.name}</p>
                {test.reason && <p className="text-sm text-slate-600"><strong>Reason/Clinical Indication:</strong> {test.reason}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500">No specific tests listed on this order.</p>
        )}
      </div>

       {prescription.tests && prescription.tests.length > 0 && (
        <div className="p-4 bg-slate-100 rounded-lg border border-slate-300 mb-6">
            <h3 className="text-md font-semibold text-slate-700 flex items-center mb-3">
              <Icons.Sparkles className="w-5 h-5 mr-2 text-purple-600" /> AI Assistant <span className="text-xs font-normal text-slate-500 ml-1">(Powered by Groq)</span>
            </h3>
            {!explanations && !isLoadingExplanations && !errorExplanations && (
                 <button onClick={handleGetExplanations} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                    Explain These Tests to a Patient
                </button>
            )}
            {isLoadingExplanations && <LoadingSpinner size="sm" text="Generating explanations..." />}
            {errorExplanations && <p className="text-red-600 text-sm">{errorExplanations}</p>}
            {explanations && (
                <div className="space-y-3 text-sm">
                    {explanations.explanations.map((item, index) => (
                        <div key={index}>
                            <h4 className="font-semibold text-slate-600">{item.name}</h4>
                            <p className="p-2 bg-white rounded border border-slate-200">{item.explanation}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
      )}
      
      {prescription.tests && prescription.tests.length > 0 && (
        <div className="text-center">
          <button
            onClick={handleProcessOrder}
            disabled={isProcessed}
            className={`w-full sm:w-auto font-semibold py-2 px-6 rounded-lg transition-colors
              ${isProcessed 
                ? 'bg-green-500 text-white cursor-not-allowed' 
                : 'bg-purple-600 hover:bg-purple-700 text-white'
              }`}
          >
            {isProcessed ? 'Order Processed (Simulated)' : 'Mark as Processed (Simulated)'}
          </button>
        </div>
      )}
      <p className="text-xs text-slate-500 mt-8 text-center">
        This is a simulated view for demonstration purposes. Ensure all patient identifiers and test codes are verified with the actual lab system. AI insights are for informational purposes only.
      </p>
    </div>
  );
};

export default LabOrderView;
