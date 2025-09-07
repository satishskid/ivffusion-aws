import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Appointment, Prescription, ProvisionalDiagnosisResult, ChatMessage, PatientProfile, Medication, TestRecommendation, PrescriptionTab, DoctorNoteSuggestion, DDxItem, DDxActionSuggestion, DDxActionSuggestedMedication, DDxActionSuggestedTest, TransactionType } from '../types';
import { 
    generateDoctorNotes, 
    generatePrescriptionWithEducation, 
    generatePrescriptionKeywords, 
    generateDoctorNoteSuggestions, 
    generateDifferentialDiagnoses, 
    suggestActionsForDDx,
    improveDoctorNotes,
    generateFollowUpQuestions,
    getLabTestExplanationForDoctor
} from '../services/aiService'; 
import LoadingSpinner from './LoadingSpinner';
import Modal from './Modal';
import { Icons } from '../constants';

interface DoctorPatientViewStageProps {
  appointment: Appointment;
  provisionalDiagnosis: ProvisionalDiagnosisResult; 
  initialSymptoms: string;
  chatHistory: ChatMessage[];
  suggestedTests: string[]; 
  uploadedReportsData?: string | null;
  patientProfile: PatientProfile | null; 
  onComplete: (prescription?: Prescription) => void;
  onViewPharmacyOrder: (prescription: Prescription) => void;
  onViewLabOrder: (prescription: Prescription) => void;
  onApiError: (error: unknown) => void;
  onLogTransaction: (type: TransactionType, chargedProviderName: string, baseAmount?: number) => void;
}

const EducativeItem: React.FC<{ title: string, content: string, type: 'med' | 'test' | 'advice' }> = ({ title, content, type }) => {
  const [isOpen, setIsOpen] = useState(false);
  let IconComponent = Icons.InformationCircle;
  let iconColor = 'text-blue-600';

  if (type === 'med') {
    IconComponent = Icons.ChatBubble; 
    iconColor = 'text-green-600';
  } else if (type === 'test') {
    IconComponent = Icons.Search; 
    iconColor = 'text-purple-600';
  }

  return (
    <div className="border border-slate-200 rounded-lg mb-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex justify-between items-center p-3 bg-slate-50 hover:bg-slate-100 rounded-t-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <span className="font-medium text-slate-700 flex items-center">
          <IconComponent className={`w-5 h-5 mr-2 ${iconColor}`} />
          {title}
        </span>
        <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-slate-500">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </span>
      </button>
      {isOpen && (
        <div className="p-4 text-sm text-slate-600 bg-white rounded-b-lg prose prose-sm max-w-none">
          <div dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br />') }} />
        </div>
      )}
    </div>
  );
};

const CopyIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 01-2.25 2.25h-1.5a2.25 2.25 0 01-2.25-2.25v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
  </svg>
);
const CheckIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);


const DoctorPatientViewStage: React.FC<DoctorPatientViewStageProps> = ({
  appointment,
  provisionalDiagnosis,
  initialSymptoms, 
  uploadedReportsData,
  patientProfile, 
  onComplete,
  onViewPharmacyOrder,
  onViewLabOrder,
  onApiError,
  onLogTransaction,
}) => {
  const [doctorNotes, setDoctorNotes] = useState<string | null>(null);
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [isLoadingInitialNotes, setIsLoadingInitialNotes] = useState<boolean>(true);
  const [isLoadingPrescription, setIsLoadingPrescription] = useState<boolean>(false);
  const [doctorSummaryForPrescription, setDoctorSummaryForPrescription] = useState<string>(''); 
  const [activeTab, setActiveTab] = useState<PrescriptionTab>(PrescriptionTab.FORMAL);

  // AI Assistant Panel State
  const [isLoadingAISuggestions, setIsLoadingAISuggestions] = useState<boolean>(false);
  const [doctorNoteAISuggestions, setDoctorNoteAISuggestions] = useState<DoctorNoteSuggestion[]>([]);
  const [prescriptionKeywords, setPrescriptionKeywords] = useState<string[]>([]);
  
  const [isLoadingDDx, setIsLoadingDDx] = useState<boolean>(false);
  const [differentialDiagnoses, setDifferentialDiagnoses] = useState<DDxItem[]>([]);
  const [selectedDDx, setSelectedDDx] = useState<DDxItem | null>(null);
  
  const [isLoadingDDxActions, setIsLoadingDDxActions] = useState<boolean>(false);
  const [ddxActionSuggestions, setDdxActionSuggestions] = useState<DDxActionSuggestion | null>(null);

  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);
  
  // New state for AI Actions
  const [isLoadingImproveNotes, setIsLoadingImproveNotes] = useState<boolean>(false);
  const [improvedNotesSuggestion, setImprovedNotesSuggestion] = useState<string | null>(null);
  const [isImproveNotesModalOpen, setIsImproveNotesModalOpen] = useState<boolean>(false);
  const [isLoadingFollowUpQuestions, setIsLoadingFollowUpQuestions] = useState<boolean>(false);
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
  const [isExplainTestModalOpen, setIsExplainTestModalOpen] = useState<boolean>(false);
  const [testToExplain, setTestToExplain] = useState<string>('');
  const [testExplanation, setTestExplanation] = useState<string | null>(null);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState<boolean>(false);


  const notesTextAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const fetchInitialNotes = async () => {
      setIsLoadingInitialNotes(true);
      try {
        const notes = await generateDoctorNotes(
          appointment.patientSymptoms,
          provisionalDiagnosis.condition || "Not specified",
          patientProfile || undefined, 
          uploadedReportsData 
        );
        setDoctorNotes(notes || "Could not generate initial notes for the doctor.");
      } catch(err) {
        onApiError(err);
      }
      setIsLoadingInitialNotes(false);
    };
    fetchInitialNotes();
  }, [appointment.patientSymptoms, provisionalDiagnosis.condition, patientProfile, uploadedReportsData, onApiError]);

   useEffect(() => {
    if (provisionalDiagnosis.condition && !doctorSummaryForPrescription) {
      let summary = `Patient presents with symptoms suggestive of ${provisionalDiagnosis.condition}. `;
      if (patientProfile?.age) summary += `Age: ${patientProfile.age}. `;
      if (patientProfile?.medicalHistory) summary += `History: ${patientProfile.medicalHistory}. `;
      if (patientProfile?.habits) summary += `Habits: ${patientProfile.habits}. `;
      setDoctorSummaryForPrescription(summary);
    }
   }, [provisionalDiagnosis.condition, patientProfile, doctorSummaryForPrescription]);

  const handleGetSuggestions = useCallback(async () => {
      if (doctorSummaryForPrescription.trim().length > 10 && provisionalDiagnosis.condition) {
        setIsLoadingAISuggestions(true);
        try {
          const [suggestions, keywords] = await Promise.all([
            generateDoctorNoteSuggestions(doctorSummaryForPrescription, provisionalDiagnosis.condition, patientProfile || undefined),
            generatePrescriptionKeywords(provisionalDiagnosis.condition, doctorSummaryForPrescription)
          ]);
          setDoctorNoteAISuggestions(suggestions || []);
          setPrescriptionKeywords(keywords || []);
        } catch(err) {
          onApiError(err);
        }
        setIsLoadingAISuggestions(false);
      } else {
        setDoctorNoteAISuggestions([]);
        setPrescriptionKeywords([]);
      }
  }, [doctorSummaryForPrescription, provisionalDiagnosis.condition, patientProfile, onApiError]);

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (doctorSummaryForPrescription.trim().length > 40 && !selectedDDx) { 
        setIsLoadingDDx(true);
        setDifferentialDiagnoses([]);
        try {
          const ddxResult = await generateDifferentialDiagnoses(
            initialSymptoms, 
            provisionalDiagnosis.condition || "N/A",
            doctorSummaryForPrescription,
            patientProfile || undefined
          );
          setDifferentialDiagnoses(ddxResult || []);
        } catch(err) {
          onApiError(err);
        }
        setIsLoadingDDx(false);
      } else if (doctorSummaryForPrescription.trim().length <= 40) {
        setDifferentialDiagnoses([]);
        setSelectedDDx(null);
        setDdxActionSuggestions(null);
      }
    }, 1200);

    return () => clearTimeout(handler);
  }, [doctorSummaryForPrescription, provisionalDiagnosis.condition, initialSymptoms, patientProfile, selectedDDx, onApiError]);

  useEffect(() => {
    const fetchActions = async () => {
      if (selectedDDx) {
        setIsLoadingDDxActions(true);
        setDdxActionSuggestions(null);
        try {
          const actions = await suggestActionsForDDx(selectedDDx.condition, patientProfile || undefined);
          setDdxActionSuggestions(actions);
        } catch(err) {
          onApiError(err);
        }
        setIsLoadingDDxActions(false);
      } else {
        setDdxActionSuggestions(null);
      }
    };
    fetchActions();
  }, [selectedDDx, patientProfile, onApiError]);

  const handleCopyToClipboard = (textToCopy: string, id: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedItemId(id);
    setTimeout(() => setCopiedItemId(null), 2000);
  };


  const appendToDoctorSummary = (textToAppend: string, withNewline: boolean = true) => {
    setDoctorSummaryForPrescription(prev => {
      const newText = `${prev ? prev.trim() + (withNewline ? '\n' : ' ') : ''}${textToAppend}`;
      return newText;
    });
    notesTextAreaRef.current?.focus();
  };
  
  const handleSuggestionClick = (suggestionText: string) => {
    appendToDoctorSummary(suggestionText, false);
    setDoctorNoteAISuggestions([]);
  };
  
  const handleKeywordClick = (keyword: string) => {
    appendToDoctorSummary(keyword + '.', true);
  };

  const handleDDxSelection = (ddx: DDxItem) => {
    setSelectedDDx(ddx);
  };
  
  const handleApplySuggestedPlan = () => {
    if (!selectedDDx || !ddxActionSuggestions) return;

    let planText = `Assessment: Patient's presentation is consistent with ${selectedDDx.condition}.\n\nPlan:\n`;

    if (ddxActionSuggestions.suggestedMedications.length > 0) {
      ddxActionSuggestions.suggestedMedications.forEach(med => {
        planText += `- Prescribe: ${med.name} ${med.typicalDosage} - ${med.typicalInstructions}.\n`;
      });
    }

    if (ddxActionSuggestions.suggestedTests.length > 0) {
      ddxActionSuggestions.suggestedTests.forEach(test => {
        planText += `- Consider Test: ${test.name} to help ${test.reason}.\n`;
      });
    }

    planText += '- General Advice: \n';

    setDoctorSummaryForPrescription(planText);
    notesTextAreaRef.current?.focus();
  };

  const handleGeneratePrescription = async () => {
    if (!doctorSummaryForPrescription.trim()) {
        alert("Please enter your notes and plan for the prescription.");
        return;
    }
    setIsLoadingPrescription(true);
    const doctorName = appointment.clinic?.doctorName || patientProfile?.name || 'Your Doctor';
    const clinicAddress = appointment.clinic?.address || 'Clinic Address';
    const clinicLicense = appointment.clinic?.clinicLicense || 'License N/A';

    const finalDiagnosisForPrescription = selectedDDx?.condition || provisionalDiagnosis.condition || "General Wellness";

    try {
      const generatedPrescription = await generatePrescriptionWithEducation(
        finalDiagnosisForPrescription,
        doctorSummaryForPrescription, 
        doctorName,
        clinicAddress,
        clinicLicense
      );
      if (generatedPrescription) {
        setPrescription(generatedPrescription);
        // Log B2B transactions upon successful prescription generation
        if (generatedPrescription.medications && generatedPrescription.medications.length > 0) {
          onLogTransaction(TransactionType.PHARMACY_NEW, "Partner Pharmacy");
        }
        if (generatedPrescription.tests && generatedPrescription.tests.length > 0) {
          // Mocking a base cost for the lab tests to demonstrate percentage fee calculation
          const MOCKED_LAB_TEST_COST = 1200;
          onLogTransaction(TransactionType.LAB_REFERRAL, "Partner Diagnostics", MOCKED_LAB_TEST_COST);
        }
      }
    } catch(err) {
      onApiError(err);
    }
    setIsLoadingPrescription(false);
  };

  const handleImproveNotes = async () => {
    if (!doctorSummaryForPrescription.trim()) return;
    setIsLoadingImproveNotes(true);
    setImprovedNotesSuggestion(null);
    try {
        const improved = await improveDoctorNotes(doctorSummaryForPrescription);
        if (improved) {
            setImprovedNotesSuggestion(improved);
            setIsImproveNotesModalOpen(true);
        }
    } catch (err) {
        onApiError(err);
    }
    setIsLoadingImproveNotes(false);
  };

  const handleApplyImprovedNotes = () => {
    if (improvedNotesSuggestion) {
        setDoctorSummaryForPrescription(improvedNotesSuggestion);
    }
    setIsImproveNotesModalOpen(false);
    setImprovedNotesSuggestion(null);
  };

  const handleSuggestFollowUpQuestions = async () => {
    if (!doctorSummaryForPrescription.trim() || !provisionalDiagnosis.condition) return;
    setIsLoadingFollowUpQuestions(true);
    setFollowUpQuestions([]);
    try {
        const questions = await generateFollowUpQuestions(doctorSummaryForPrescription, provisionalDiagnosis.condition);
        if (questions) {
            setFollowUpQuestions(questions);
        }
    } catch (err) {
        onApiError(err);
    }
    setIsLoadingFollowUpQuestions(false);
  };

  const handleFollowUpQuestionClick = (question: string) => {
    appendToDoctorSummary(`Patient Question: ${question}`, true);
  };

  const handleExplainTest = async () => {
    if (!testToExplain.trim()) return;
    setIsLoadingExplanation(true);
    setTestExplanation(null);
    try {
        const explanation = await getLabTestExplanationForDoctor(testToExplain);
        setTestExplanation(explanation);
    } catch (err) {
        onApiError(err);
    }
    setIsLoadingExplanation(false);
  };

  const handleCopyExplanation = () => {
    if (testExplanation) {
        navigator.clipboard.writeText(testExplanation);
        alert("Explanation copied to clipboard!");
    }
  };

  const handleAppendExplanation = () => {
    if (testExplanation) {
      appendToDoctorSummary(
        `\n--- Patient Education: ${testToExplain} ---\n${testExplanation}\n--- End Education ---`
      );
      alert("Explanation appended to notes!");
      setIsExplainTestModalOpen(false);
      setTestToExplain('');
      setTestExplanation(null);
    }
  };


  const AILoadingIndicator = () => <div className="flex items-center text-xs text-slate-500"><LoadingSpinner size="sm" /> <span className="ml-2">AI thinking...</span></div>;

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 mb-6 text-center">Consultation Hub</h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-2/3 space-y-6">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Consultation Details</h3>
            <p className="text-sm text-slate-600"><strong>Patient:</strong> {patientProfile?.name ? `${patientProfile.name} (Age: ${patientProfile.age || 'N/A'})` : 'N/A'}</p>
            <p className="text-sm text-slate-600"><strong>Doctor:</strong> {appointment.clinic.doctorName || 'N/A'}</p>
            <p className="text-sm text-slate-600"><strong>Appointment:</strong> {new Date(appointment.dateTime).toLocaleString()}</p>
            <p className="text-sm text-slate-600"><strong>Initial AI Assessment:</strong> <span className="font-medium">{provisionalDiagnosis.condition || "N/A"}</span> (Confidence: {provisionalDiagnosis.confidence || 'N/A'})</p>
            {uploadedReportsData && <p className="text-sm text-slate-600"><strong>Uploaded Reports:</strong> <span className="italic">"{uploadedReportsData.substring(0,100)}..."</span></p>}
            <div className="flex justify-between items-start mt-3">
                <h4 className="font-medium text-slate-700 mb-1">AI Pre-Consultation Notes:</h4>
                {doctorNotes && (
                    <button onClick={() => handleCopyToClipboard(doctorNotes, 'pre-consult-notes')} className="text-slate-500 hover:text-blue-600 transition-colors p-1 -mr-1 -mt-1" title="Copy notes">
                         {copiedItemId === 'pre-consult-notes' ? <CheckIcon className="w-4 h-4 text-green-600" /> : <CopyIcon className="w-4 h-4" />}
                    </button>
                )}
            </div>
            {isLoadingInitialNotes ? <LoadingSpinner text="Generating notes..." size="sm" /> : (
              <div className="text-xs p-2 bg-white border rounded whitespace-pre-wrap custom-scrollbar max-h-28 overflow-y-auto">{doctorNotes}</div>
            )}
          </div>

          {!prescription && (
            <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
              <h3 className="text-lg font-semibold text-indigo-700 mb-1">Doctor's Notes & Plan</h3>
              <p className="text-xs text-indigo-600 mb-3">Type your observations, assessment, and plan. The AI Assistant will provide suggestions.</p>
              <textarea 
                  ref={notesTextAreaRef}
                  value={doctorSummaryForPrescription}
                  onChange={(e) => {
                    setDoctorSummaryForPrescription(e.target.value);
                    if (selectedDDx) setSelectedDDx(null); 
                  }}
                  placeholder="e.g., Patient c/o sore throat, fever. On exam, tonsillar exudates noted. Plan for rapid strep..."
                  className="w-full p-2 border border-indigo-300 rounded-md h-40 custom-scrollbar text-sm focus:ring-1 focus:ring-indigo-500"
                  aria-label="Doctor's notes and plan"
              />
            </div>
          )}

          {isLoadingPrescription && !prescription && <div className="p-4 text-center"><LoadingSpinner text="Generating prescription details..." /></div>}
          {prescription && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="mb-4 border-b border-green-300">
                <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                  {(Object.values(PrescriptionTab) as PrescriptionTab[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`${
                        activeTab === tab
                          ? 'border-green-500 text-green-700'
                          : 'border-transparent text-slate-600 hover:text-slate-700 hover:border-slate-300'
                      } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors`}
                      aria-current={activeTab === tab ? 'page' : undefined}
                    >
                      {tab}
                    </button>
                  ))}
                </nav>
              </div>
              <div>
                {activeTab === PrescriptionTab.FORMAL && (
                  <div className="space-y-3 text-sm">
                    <h3 className="text-md font-semibold text-green-800">Formal Prescription</h3>
                     <p><strong>Doctor:</strong> {prescription.doctorName || 'N/A'}</p>
                     <p><strong>Clinic:</strong> {prescription.clinicAddress || 'N/A'}</p>
                    {(prescription.clinicLicense && prescription.clinicLicense !== 'License N/A') && <p><strong>License:</strong> {prescription.clinicLicense}</p>}
                    {prescription.medications && prescription.medications.length > 0 && (
                      <div>
                        <h4 className="font-medium text-green-700 mt-2 mb-1">Medications:</h4>
                        <ul className="list-disc list-inside pl-2 space-y-1">
                          {prescription.medications.map((med, index) => (
                            <li key={index}><strong>{med.name} {med.dosage}:</strong> {med.instructions}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {prescription.tests && prescription.tests.length > 0 && (
                      <div>
                        <h4 className="font-medium text-purple-700 mt-2 mb-1">Recommended Tests:</h4>
                        <ul className="list-disc list-inside pl-2 space-y-1">
                          {prescription.tests.map((test, index) => (
                            <li key={index}><strong>{test.name}:</strong> {test.reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {prescription.generalAdvice && (
                      <div>
                        <h4 className="font-medium text-blue-700 mt-2 mb-1">General Advice:</h4>
                        <p>{prescription.generalAdvice}</p>
                      </div>
                    )}
                  </div>
                )}
                {activeTab === PrescriptionTab.EDUCATION && (
                  <div className="space-y-2">
                    <h3 className="text-md font-semibold text-green-800">Patient Education</h3>
                    {prescription.medications.map((med, index) => (
                      <EducativeItem 
                          key={`med-edu-${index}`}
                          title={`${med.name} (${med.dosage})`}
                          content={`<strong>What it's for & How it helps:</strong><br/>${med.education}<br/><br/><strong>Important Instructions:</strong><br/>${med.instructions}<br/><br/><strong>Tips for taking your medication:</strong><br/>${med.adherenceTips}`}
                          type="med" />
                    ))}
                    {prescription.tests.map((test, index) => (
                      <EducativeItem 
                          key={`test-edu-${index}`}
                          title={test.name}
                          content={`<strong>Why this test is recommended:</strong><br/>${test.reason}<br/><br/><strong>What to expect & How it helps:</strong><br/>${test.education}`}
                          type="test" />
                    ))}
                    {prescription.generalAdvice && (
                      <EducativeItem title="Important Health Information" content={prescription.generalAdvice} type="advice" />
                    )}
                  </div>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-4">This information is for educational purposes. Always follow your doctor's specific instructions.</p>
              <div className="mt-4 flex flex-col sm:flex-row gap-2">
                <button onClick={() => onViewPharmacyOrder(prescription)} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 px-3 rounded-lg text-xs" disabled={!prescription.medications || prescription.medications.length === 0}>View Pharmacy Order</button>
                <button onClick={() => onViewLabOrder(prescription)} className="flex-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold py-2 px-3 rounded-lg text-xs" disabled={!prescription.tests || prescription.tests.length === 0}>View Lab Order</button>
              </div>
            </div>
          )}
        </div>

        {!prescription && (
          <div className="lg:w-1/3 p-4 bg-slate-100 rounded-lg border border-slate-300 space-y-4 custom-scrollbar max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-slate-700 flex items-center sticky top-0 bg-slate-100 py-2 z-10 -mt-4 -mx-4 px-4 border-b border-slate-300 rounded-t-lg">
              <Icons.Sparkles className="w-5 h-5 mr-2 text-blue-500" /> AI Assistant
            </h3>
            
            <div className="space-y-2">
                <p className="text-xs font-medium text-slate-600">AI Actions</p>
                <div className="grid grid-cols-2 gap-2">
                    <button onClick={handleGetSuggestions} disabled={isLoadingAISuggestions || !doctorSummaryForPrescription.trim()} className="text-xs bg-slate-700 hover:bg-slate-800 text-white font-semibold py-2 px-2 rounded-md transition-colors disabled:opacity-50">
                        {isLoadingAISuggestions ? '...' : 'Get Suggestions'}
                    </button>
                    <button onClick={() => setIsExplainTestModalOpen(true)} className="text-xs bg-slate-700 hover:bg-slate-800 text-white font-semibold py-2 px-2 rounded-md transition-colors">
                        Explain lab tests
                    </button>
                    <button onClick={handleImproveNotes} disabled={isLoadingImproveNotes || !doctorSummaryForPrescription.trim()} className="text-xs bg-slate-700 hover:bg-slate-800 text-white font-semibold py-2 px-2 rounded-md transition-colors disabled:opacity-50">
                        {isLoadingImproveNotes ? '...' : 'Improve Doctor Notes'}
                    </button>
                    <button onClick={handleSuggestFollowUpQuestions} disabled={isLoadingFollowUpQuestions || !doctorSummaryForPrescription.trim()} className="text-xs bg-slate-700 hover:bg-slate-800 text-white font-semibold py-2 px-2 rounded-md transition-colors disabled:opacity-50">
                        {isLoadingFollowUpQuestions ? '...' : 'Suggest follow-up'}
                    </button>
                </div>

                {isLoadingFollowUpQuestions && <AILoadingIndicator />}
                {followUpQuestions.length > 0 && (
                    <div className="space-y-1 pt-2">
                        <p className="text-xs font-medium text-slate-600">Suggested Questions for Patient:</p>
                        {followUpQuestions.map((q, i) => (
                            <button key={`q-${i}`} onClick={() => handleFollowUpQuestionClick(q)} className="block w-full text-left text-xs p-1.5 bg-sky-100 text-sky-800 rounded hover:bg-sky-200 border border-sky-200">
                                {q}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="space-y-1 pt-3 border-t border-slate-300">
              <p className="text-xs font-medium text-slate-600">Note Suggestions</p>
              {isLoadingAISuggestions && <AILoadingIndicator />}
              {!isLoadingAISuggestions && doctorNoteAISuggestions.length === 0 && prescriptionKeywords.length === 0 && <p className="text-xs text-slate-500">Click "Get Suggestions" to populate this area...</p>}
              <div className="flex flex-wrap gap-1">
                {doctorNoteAISuggestions.map((s, i) => (
                  <button key={`notesuggest-${i}`} onClick={() => handleSuggestionClick(s.suggestion)}
                          className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 text-xs px-2 py-0.5 rounded-full border border-indigo-300" title={s.type}>
                    {s.suggestion}
                  </button>
                ))}
              </div>
            </div>

            {!isLoadingAISuggestions && prescriptionKeywords.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-600">Related Keywords</p>
                <div className="flex flex-wrap gap-1">
                  {prescriptionKeywords.map(keyword => (
                    <button key={keyword} onClick={() => handleKeywordClick(keyword)}
                            className="bg-teal-100 text-teal-700 hover:bg-teal-200 text-xs px-2 py-0.5 rounded-full border border-teal-300">
                      {keyword}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(doctorSummaryForPrescription.trim().length > 40 || differentialDiagnoses.length > 0) && (
                <div className="pt-3 border-t border-slate-300 space-y-2">
                    <p className="text-xs font-medium text-slate-600">Differential Diagnoses (DDx):</p>
                    {isLoadingDDx && <AILoadingIndicator />}
                    {!isLoadingDDx && differentialDiagnoses.length === 0 && doctorSummaryForPrescription.trim().length > 40 && <p className="text-xs text-slate-500">No specific DDx to suggest currently. Refine notes if needed.</p>}
                    {differentialDiagnoses.map((ddx, i) => (
                        <div key={`ddx-${i}`} onClick={() => handleDDxSelection(ddx)}
                            className={`p-2.5 border rounded-lg cursor-pointer text-sm transition-all ${selectedDDx?.condition === ddx.condition ? 'bg-purple-100 border-purple-400 shadow-md' : 'bg-white border-slate-300 hover:border-purple-300 hover:bg-purple-50'}`}>
                            <div className="flex justify-between items-center">
                                <h4 className="font-semibold text-purple-800">{ddx.condition}</h4>
                                <button onClick={(e) => { e.stopPropagation(); handleCopyToClipboard(`${ddx.condition}: ${ddx.rationale}`, `ddx-${i}`); }} className="text-slate-400 hover:text-purple-700 p-1 -mr-1" title="Copy DDx">
                                    {copiedItemId === `ddx-${i}` ? <CheckIcon className="w-4 h-4 text-green-600" /> : <CopyIcon className="w-4 h-4" />}
                                </button>
                            </div>
                            <p className="text-xs text-purple-700 mt-1">{ddx.rationale}</p>
                        </div>
                    ))}
                </div>
            )}

            {selectedDDx && (
              <div className="pt-3 border-t border-slate-300 space-y-2">
                <p className="text-xs font-medium text-slate-600">Suggested Plan for <span className="font-bold">{selectedDDx.condition}</span>:</p>
                {isLoadingDDxActions && <AILoadingIndicator />}
                {!isLoadingDDxActions && ddxActionSuggestions && (
                  <div className="space-y-2 text-xs">
                    {ddxActionSuggestions.suggestedMedications.map((med, i) => (
                       <div key={`medaction-${i}`} className="flex items-center justify-between bg-lime-100 text-lime-800 p-1.5 rounded border border-lime-300">
                          <span><strong>Med:</strong> {med.name} <span className="text-lime-700">({med.typicalDosage})</span></span>
                          <button onClick={() => appendToDoctorSummary(`- Prescribe: ${med.name} ${med.typicalDosage} - ${med.typicalInstructions}.\n`)} className="bg-lime-300 hover:bg-lime-400 text-lime-900 font-bold w-5 h-5 rounded-full flex items-center justify-center text-xs" title="Add to notes">+</button>
                       </div>
                    ))}
                     {ddxActionSuggestions.suggestedTests.map((test, i) => (
                      <div key={`testaction-${i}`} className="flex items-center justify-between bg-sky-100 text-sky-800 p-1.5 rounded border border-sky-300">
                        <span><strong>Test:</strong> {test.name} <span className="text-sky-700">({test.reason})</span></span>
                        <button onClick={() => appendToDoctorSummary(`- Order Test: ${test.name} to ${test.reason}.\n`)} className="bg-sky-300 hover:bg-sky-400 text-sky-900 font-bold w-5 h-5 rounded-full flex items-center justify-center text-xs" title="Add to notes">+</button>
                      </div>
                    ))}
                    {(ddxActionSuggestions.suggestedMedications.length > 0 || ddxActionSuggestions.suggestedTests.length > 0) && (
                      <button
                        onClick={handleApplySuggestedPlan}
                        className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-1.5 px-2 rounded-lg"
                      >
                        Add Entire Plan to Notes
                      </button>
                    )}
                    {!ddxActionSuggestions.suggestedTests.length && !ddxActionSuggestions.suggestedMedications.length && (
                        <p className="text-xs text-slate-500">No specific common tests or medications flagged for this selection.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        {!prescription && (
            <button 
                onClick={handleGeneratePrescription} 
                disabled={isLoadingPrescription || !doctorSummaryForPrescription.trim()}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center text-base shadow-md hover:shadow-lg"
            >
                {isLoadingPrescription ? <LoadingSpinner size="sm" /> : <Icons.Sparkles className="w-5 h-5 mr-2" />}
                Generate Patient Prescription
            </button>
        )}
        <button 
          onClick={() => onComplete(prescription || undefined)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:shadow-lg"
        >
          {prescription ? 'Finalize & Return to Welcome' : 'Cancel & Return to Welcome'}
        </button>
      </div>

      <Modal 
          isOpen={isImproveNotesModalOpen} 
          onClose={() => setIsImproveNotesModalOpen(false)} 
          title="AI Note Improvement Suggestion"
          footer={
              <div className="flex justify-end gap-3">
                  <button onClick={() => setIsImproveNotesModalOpen(false)} className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-lg">
                      Cancel
                  </button>
                  <button onClick={handleApplyImprovedNotes} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg">
                      Apply Improvement
                  </button>
              </div>
          }
      >
          <div>
              <h4 className="font-semibold text-slate-700 mb-2">Original Notes:</h4>
              <p className="text-sm p-3 bg-slate-100 border rounded-md whitespace-pre-wrap">{doctorSummaryForPrescription}</p>
              <h4 className="font-semibold text-slate-700 mt-4 mb-2">Suggested Improvement:</h4>
              <p className="text-sm p-3 bg-green-50 border border-green-200 rounded-md whitespace-pre-wrap">{improvedNotesSuggestion}</p>
          </div>
      </Modal>

      <Modal 
          isOpen={isExplainTestModalOpen} 
          onClose={() => { setIsExplainTestModalOpen(false); setTestToExplain(''); setTestExplanation(null); }} 
          title="Explain Lab Test for Patient"
      >
          <div className="space-y-3">
              <p className="text-sm text-slate-600">Enter the name of a lab test to get a simple, patient-friendly explanation.</p>
              <div className="flex gap-2">
                  <input 
                      type="text" 
                      value={testToExplain} 
                      onChange={e => setTestToExplain(e.target.value)}
                      placeholder="e.g., CBC or Complete Blood Count"
                      className="flex-grow p-2 border border-slate-300 rounded-md"
                  />
                  <button onClick={handleExplainTest} disabled={isLoadingExplanation || !testToExplain.trim()} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-md disabled:opacity-50">
                      {isLoadingExplanation ? <LoadingSpinner size="sm" /> : 'Explain'}
                  </button>
              </div>
              {testExplanation && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-md mt-3">
                      <p className="text-sm text-slate-800 whitespace-pre-wrap">{testExplanation}</p>
                      <div className="flex items-center gap-4 mt-3">
                        <button onClick={handleCopyExplanation} className="text-xs text-blue-600 hover:underline font-medium">
                            Copy to clipboard
                        </button>
                        <button onClick={handleAppendExplanation} className="text-xs text-green-600 hover:underline font-medium">
                            Append to Notes
                        </button>
                      </div>
                  </div>
              )}
          </div>
      </Modal>

    </div>
  );
};

export default DoctorPatientViewStage;
