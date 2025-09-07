import React, { useState, useCallback, useEffect } from 'react';
import { AppStage, ChatMessage, Clinic, Appointment, ProvisionalDiagnosisResult, PatientProfile, Episode, Prescription, BusinessType, FeeSettings, FeeBasis, MarketplaceApplication, Transaction, TransactionType } from './types';
import SymptomInputStage from './components/SymptomInputStage';
import ClinicSelectionStage from './components/ClinicSelectionStage';
import BookingStage from './components/BookingStage';
import DoctorPatientViewStage from './components/DoctorPatientViewStage';
import PatientProfileStage from './components/PatientProfileStage'; 
import InteractionHistoryView from './components/InteractionHistoryView'; 
import PharmacyOrderView from './components/PharmacyOrderView';
import LabOrderView from './components/LabOrderView';
import MarketplaceWelcomeStage from './components/MarketplaceWelcomeStage';
import MarketplaceOnboardingFormStage from './components/MarketplaceOnboardingFormStage';
import ProviderSubscriptionSelectionStage from './components/ProviderSubscriptionSelectionStage';
import MarketplaceConfirmationStage from './components/MarketplaceConfirmationStage';
import MarketplaceAdminDashboard from './components/MarketplaceAdminDashboard';
import MarketplaceAdminFeeControl from './components/MarketplaceAdminFeeControl';
import ProviderSubscriptionTiers from './components/ProviderSubscriptionTiers';
import MarketplaceAdminLedger from './components/MarketplaceAdminLedger';
import ApiKeyModal from './components/ApiKeyModal';
import { savePatientProfile, loadPatientProfile, saveEpisode, loadEpisodes } from './services/localStorageService'; 
import { loadTransactions, logTransaction as logTransactionService } from './services/transactionService';
import * as apiKeyService from './services/apiKeyService';
import { Icons } from './constants';
import { ApiKeyError } from './services/aiService';

const WelcomeScreen: React.FC<{ 
  onStart: () => void; 
  onViewHistory: () => void; 
  onManageProfile: () => void;
  onGoToMarketplace: () => void;
  onGoToAdminPortal: () => void;
  onManageApiKey: () => void;
  hasProfile: boolean;
  hasHistory: boolean;
  apiKeySet: boolean;
}> = ({ onStart, onViewHistory, onManageProfile, onGoToMarketplace, onGoToAdminPortal, onManageApiKey, hasProfile, hasHistory, apiKeySet }) => (
  <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg mx-auto text-center relative">
    <button onClick={onManageApiKey} className="absolute top-4 right-4 text-slate-500 hover:text-blue-600 transition-colors" title="Manage API Key">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
          <path fillRule="evenodd" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.242 1.417l-1.07 1.07c-.12.12-.225.26-.3.411.024.113.042.227.053.342.014.132.021.265.021.4a5.25 5.25 0 01-5.25 5.25h-.038c-.134 0-.268-.007-.402-.021-.115-.011-.229-.023-.342-.053.15-.075.29-.158.422-.257l1.07-1.07a1.125 1.125 0 01.242-1.417l-1.296-2.247a1.125 1.125 0 01-1.37-.49l-1.217.456c-.355.133-.75.072-1.075-.124a6.522 6.522 0 01-.22-.127c-.332-.183-.582-.496-.645-.87l-.213-1.281zM12 15a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
        </svg>
    </button>
    <Icons.ChatBubble className="w-16 h-16 text-blue-600 mx-auto mb-4"/>
    <h1 className="text-3xl font-bold text-slate-800 mb-2">Primary Care Assistant</h1>
    <p className="text-slate-600 mb-8">Your AI-powered guide to understanding your symptoms and finding care.</p>
    
    <div className="space-y-4">
      <button 
        onClick={onStart} 
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-lg hover:shadow-xl text-lg flex items-center justify-center"
      >
        <Icons.Sparkles className="w-6 h-6 mr-2"/>
        Get Started
      </button>
      
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={onManageProfile} 
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          {hasProfile ? 'Update' : 'Create'} Profile
        </button>
        <button 
          onClick={onViewHistory} 
          disabled={!hasHistory}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg transition-colors disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          View History
        </button>
      </div>
    </div>
    <div className="mt-8 pt-4 border-t border-slate-200 text-sm">
        <a href="#" onClick={(e) => { e.preventDefault(); onGoToMarketplace(); }} className="text-blue-600 hover:underline">Are you a healthcare provider? Join our network.</a>
        <br/>
        <a href="#" onClick={(e) => { e.preventDefault(); onGoToAdminPortal(); }} className="text-slate-500 hover:underline text-xs mt-2 inline-block">Marketplace Admin Portal</a>
    </div>
    {!apiKeySet && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-800">
            Please set your Google Gemini API key by clicking the gear icon to enable AI features.
        </div>
    )}
  </div>
);

const TestComponent: React.FC = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-blue-600">Test Component</h1>
      <p className="text-green-500">This is a test to see if Tailwind CSS is working.</p>
      <div className="bg-red-200 p-4 rounded-lg mt-4">
        <p className="text-red-800">If you can see this styled div, Tailwind CSS is working!</p>
      </div>
    </div>
  );
};

const App: React.FC = () => {
    const [appStage, setAppStage] = useState<AppStage>(AppStage.WELCOME);
    const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [initialSymptoms, setInitialSymptoms] = useState<string>('');
    const [provisionalDiagnosis, setProvisionalDiagnosis] = useState<ProvisionalDiagnosisResult | null>(null);
    const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
    const [appointment, setAppointment] = useState<Appointment | null>(null);
    const [suggestedTests, setSuggestedTests] = useState<string[]>([]);
    const [uploadedReportsData, setUploadedReportsData] = useState<string | null>(null);
    const [prescription, setPrescription] = useState<Prescription | null>(null);
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
    const [apiKeyError, setApiKeyError] = useState<string | null>(null);

    // Marketplace & Admin State
    const [marketplaceApplication, setMarketplaceApplication] = useState<MarketplaceApplication | null>(null);
    const [currentMarketplaceBusinessType, setCurrentMarketplaceBusinessType] = useState<BusinessType | null>(null);
    const [feeSettings, setFeeSettings] = useState<FeeSettings>({
        consultation: { basis: FeeBasis.FIXED, value: 50 },
        lab: { basis: FeeBasis.PERCENTAGE, value: 5, maxCap: 150 },
        pharmacyNew: { basis: FeeBasis.FIXED, value: 20 },
        pharmacyRefill: { basis: FeeBasis.FIXED, value: 10 },
    });
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    useEffect(() => {
        setPatientProfile(loadPatientProfile());
        setEpisodes(loadEpisodes());
        setTransactions(loadTransactions());
        const loadedApiKey = apiKeyService.loadApiKey();
        if (loadedApiKey) {
            setApiKey(loadedApiKey);
        }
    }, []);

    const resetToWelcome = useCallback(() => {
        setAppStage(AppStage.WELCOME);
        setChatHistory([]);
        setInitialSymptoms('');
        setProvisionalDiagnosis(null);
        setSelectedClinic(null);
        setAppointment(null);
        setSuggestedTests([]);
        setUploadedReportsData(null);
        setPrescription(null);
    }, []);

    // Effect to guard stages that require data from previous steps.
    // If data is missing (e.g., on page reload), it resets to the welcome screen.
    useEffect(() => {
        const guardChecks: { [key in AppStage]?: () => boolean } = {
            [AppStage.CLINIC_SELECTION]: () => !!provisionalDiagnosis,
            [AppStage.BOOKING_CONFIRMATION]: () => !!(selectedClinic && provisionalDiagnosis),
            [AppStage.DOCTOR_PATIENT_VIEW]: () => !!(appointment && provisionalDiagnosis && patientProfile),
            [AppStage.PHARMACY_ORDER_VIEW]: () => !!(prescription && patientProfile && appointment),
            [AppStage.LAB_ORDER_VIEW]: () => !!(prescription && patientProfile && appointment),
            [AppStage.MARKETPLACE_ONBOARDING_FORM]: () => !!currentMarketplaceBusinessType,
            [AppStage.PROVIDER_SUBSCRIPTION_SELECTION]: () => !!marketplaceApplication,
        };

        const check = guardChecks[appStage];
        if (check && !check()) {
            console.warn(`Redirecting to welcome: Invalid state for stage ${AppStage[appStage]}`);
            resetToWelcome();
        }
    }, [appStage, provisionalDiagnosis, selectedClinic, appointment, patientProfile, prescription, currentMarketplaceBusinessType, marketplaceApplication, resetToWelcome]);


    const handleApiError = useCallback((error: unknown) => {
        if (error instanceof ApiKeyError) {
            setApiKeyError(error.message);
            setIsApiKeyModalOpen(true);
        } else {
            console.error("An unexpected API error occurred:", error);
            alert("An unexpected error occurred. Please check the console for details.");
        }
    }, []);

    const handleStart = () => {
        if (!apiKey) {
            setIsApiKeyModalOpen(true);
            return;
        }
        if (patientProfile) {
            setAppStage(AppStage.SYMPTOM_INPUT_CHAT);
        } else {
            setAppStage(AppStage.PATIENT_PROFILE);
        }
    };
    
    const handleProfileSaved = (profile: PatientProfile) => {
        setPatientProfile(profile);
        savePatientProfile(profile);
        if (appStage === AppStage.PATIENT_PROFILE) {
             setAppStage(AppStage.SYMPTOM_INPUT_CHAT);
        } else {
             setAppStage(AppStage.WELCOME);
        }
    };
    
    const handleSymptomAnalysisComplete = (diagnosis: ProvisionalDiagnosisResult, symptoms: string, history: ChatMessage[]) => {
        setProvisionalDiagnosis(diagnosis);
        setInitialSymptoms(symptoms);
        setChatHistory(history);
        setAppStage(AppStage.CLINIC_SELECTION);
    };

    const handleClinicSelected = (clinic: Clinic) => {
        setSelectedClinic(clinic);
        setAppStage(AppStage.BOOKING_CONFIRMATION);
    };
    
    const handleBookingConfirmed = (confirmedAppointment: Appointment, updatedProvisionalDiagnosis: ProvisionalDiagnosisResult | null, tests: string[], reportsData?: string | null) => {
        // Explicitly merge the selectedClinic from this component's state to ensure the appointment object is complete.
        const finalAppointment = {
            ...confirmedAppointment,
            clinic: selectedClinic!, // selectedClinic is guaranteed to be available at this stage.
        };

        setAppointment(finalAppointment);
        setSuggestedTests(tests);
        if (updatedProvisionalDiagnosis) {
            setProvisionalDiagnosis(updatedProvisionalDiagnosis);
        }
        if(reportsData) {
            setUploadedReportsData(reportsData);
        }
        setAppStage(AppStage.DOCTOR_PATIENT_VIEW);
    };
    
    const handleConsultationComplete = (generatedPrescription?: Prescription) => {
        const episode: Episode = {
            id: new Date().toISOString(),
            date: new Date().toLocaleDateString(),
            patientName: patientProfile?.name,
            initialSymptomsSummary: initialSymptoms.substring(0, 100) + (initialSymptoms.length > 100 ? '...' : ''),
            provisionalDiagnosisSummary: `${provisionalDiagnosis?.condition || 'N/A'} (Confidence: ${provisionalDiagnosis?.confidence || 'N/A'})`,
            clinicName: appointment?.clinic.name,
            prescriptionSummary: generatedPrescription 
                ? `Meds: ${generatedPrescription.medications.length}, Tests: ${generatedPrescription.tests.length}` 
                : 'No prescription generated.',
        };
        const newEpisodes = saveEpisode(episode);
        setEpisodes(newEpisodes);

        if (generatedPrescription) {
            setPrescription(generatedPrescription);
        }
        
        resetToWelcome();
    };

    const handleLogTransaction = useCallback((type: TransactionType, chargedProviderName: string, baseAmount?: number) => {
        const newTransactions = logTransactionService(type, chargedProviderName, feeSettings, baseAmount);
        setTransactions(newTransactions);
    }, [feeSettings]);

    const handleSaveApiKey = (key: string) => {
        apiKeyService.saveApiKey(key);
        setApiKey(key);
        setApiKeyError(null);
        setIsApiKeyModalOpen(false);
    };
    const handleClearApiKey = () => {
        apiKeyService.clearApiKey();
        setApiKey(null);
        setApiKeyError(null);
        setIsApiKeyModalOpen(false);
    };

    const handleStartMarketplaceOnboarding = (businessType: BusinessType) => {
        setCurrentMarketplaceBusinessType(businessType);
        setAppStage(AppStage.MARKETPLACE_ONBOARDING_FORM);
    };
    const handleMarketplaceFormSubmit = (application: MarketplaceApplication) => {
        setMarketplaceApplication(application);
        setAppStage(AppStage.PROVIDER_SUBSCRIPTION_SELECTION);
    };
    const handleSubscriptionSelected = (tierName: string) => {
        if(marketplaceApplication) {
            const finalApplication = { ...marketplaceApplication, selectedTier: tierName };
            setMarketplaceApplication(finalApplication);
            console.log("Final Marketplace Application:", finalApplication);
            setAppStage(AppStage.MARKETPLACE_CONFIRMATION);
        }
    };
    const handleFeeSettingsSave = (newFees: FeeSettings) => {
        setFeeSettings(newFees);
        alert("Fee settings updated for this session.");
        setAppStage(AppStage.ADMIN_DASHBOARD);
    };

    const renderStage = () => {
        // For testing purposes, let's temporarily render the TestComponent
        // return <TestComponent />;
        
        switch (appStage) {
            case AppStage.WELCOME:
                return <WelcomeScreen 
                    onStart={handleStart} 
                    onViewHistory={() => setAppStage(AppStage.INTERACTION_HISTORY)}
                    onManageProfile={() => setAppStage(AppStage.PATIENT_PROFILE)}
                    onGoToMarketplace={() => setAppStage(AppStage.MARKETPLACE_WELCOME)}
                    onGoToAdminPortal={() => setAppStage(AppStage.ADMIN_DASHBOARD)}
                    onManageApiKey={() => setIsApiKeyModalOpen(true)}
                    hasProfile={!!patientProfile} 
                    hasHistory={episodes.length > 0} 
                    apiKeySet={!!apiKey}
                />;
            case AppStage.PATIENT_PROFILE:
                 return <PatientProfileStage initialProfile={patientProfile} onProfileSaved={handleProfileSaved} onBackToWelcome={resetToWelcome} />;
            case AppStage.SYMPTOM_INPUT_CHAT:
                return <SymptomInputStage patientProfile={patientProfile} onNextStage={handleSymptomAnalysisComplete} onApiError={handleApiError} />;
            case AppStage.CLINIC_SELECTION:
                return <ClinicSelectionStage provisionalDiagnosis={provisionalDiagnosis} onClinicSelected={handleClinicSelected} onBack={() => setAppStage(AppStage.SYMPTOM_INPUT_CHAT)} />;
            case AppStage.BOOKING_CONFIRMATION:
                if (!selectedClinic || !provisionalDiagnosis) return null;
                return <BookingStage 
                            clinic={selectedClinic} 
                            provisionalDiagnosis={provisionalDiagnosis} 
                            initialSymptoms={initialSymptoms}
                            chatHistory={chatHistory}
                            patientProfile={patientProfile}
                            onBookingConfirmed={handleBookingConfirmed} 
                            onBack={() => setAppStage(AppStage.CLINIC_SELECTION)} 
                            onApiError={handleApiError}
                            onLogTransaction={handleLogTransaction}
                        />;
            case AppStage.DOCTOR_PATIENT_VIEW:
                if (!appointment || !provisionalDiagnosis || !patientProfile) return null;
                 return <DoctorPatientViewStage 
                            appointment={appointment}
                            provisionalDiagnosis={provisionalDiagnosis}
                            initialSymptoms={initialSymptoms}
                            chatHistory={chatHistory}
                            suggestedTests={suggestedTests}
                            uploadedReportsData={uploadedReportsData}
                            patientProfile={patientProfile}
                            onComplete={handleConsultationComplete} 
                            onViewPharmacyOrder={(p) => { setPrescription(p); setAppStage(AppStage.PHARMACY_ORDER_VIEW); }}
                            onViewLabOrder={(p) => { setPrescription(p); setAppStage(AppStage.LAB_ORDER_VIEW); }}
                            onApiError={handleApiError}
                            onLogTransaction={handleLogTransaction}
                        />;
            case AppStage.INTERACTION_HISTORY:
                 return <InteractionHistoryView episodes={episodes} onBack={resetToWelcome} onClearHistory={() => { saveEpisode(null, true); setEpisodes([]); }} />;
            case AppStage.PHARMACY_ORDER_VIEW:
                if (!prescription || !patientProfile || !appointment) return null;
                return <PharmacyOrderView prescription={prescription} patientProfile={patientProfile} appointment={appointment} onBack={() => setAppStage(AppStage.DOCTOR_PATIENT_VIEW)} onLogTransaction={handleLogTransaction}/>;
            case AppStage.LAB_ORDER_VIEW:
                if (!prescription || !patientProfile || !appointment) return null;
                return <LabOrderView prescription={prescription} patientProfile={patientProfile} appointment={appointment} onBack={() => setAppStage(AppStage.DOCTOR_PATIENT_VIEW)} />;
            case AppStage.MARKETPLACE_WELCOME:
                return <MarketplaceWelcomeStage onProceed={handleStartMarketplaceOnboarding} onBackToMainWelcome={resetToWelcome} />;
            case AppStage.MARKETPLACE_ONBOARDING_FORM:
                if (!currentMarketplaceBusinessType) return null;
                return <MarketplaceOnboardingFormStage businessType={currentMarketplaceBusinessType} onSubmit={handleMarketplaceFormSubmit} onBack={() => setAppStage(AppStage.MARKETPLACE_WELCOME)} />;
            case AppStage.PROVIDER_SUBSCRIPTION_SELECTION:
                 if (!marketplaceApplication) return null;
                return <ProviderSubscriptionSelectionStage onSelectTierAndSubmit={handleSubscriptionSelected} onBack={() => setAppStage(AppStage.MARKETPLACE_ONBOARDING_FORM)} />;
            case AppStage.MARKETPLACE_CONFIRMATION:
                return <MarketplaceConfirmationStage onFinish={resetToWelcome} />;
            case AppStage.ADMIN_DASHBOARD:
                return <MarketplaceAdminDashboard 
                    onNavigateToFees={() => setAppStage(AppStage.ADMIN_FEE_MANAGEMENT)}
                    onNavigateToSubscriptions={() => setAppStage(AppStage.ADMIN_SUBSCRIPTION_TIERS)}
                    onNavigateToLedger={() => setAppStage(AppStage.ADMIN_TRANSACTION_LEDGER)}
                    onBackToMainWelcome={resetToWelcome}
                />;
            case AppStage.ADMIN_FEE_MANAGEMENT:
                return <MarketplaceAdminFeeControl initialFees={feeSettings} onSave={handleFeeSettingsSave} onBack={() => setAppStage(AppStage.ADMIN_DASHBOARD)} />;
            case AppStage.ADMIN_SUBSCRIPTION_TIERS:
                return <ProviderSubscriptionTiers onBack={() => setAppStage(AppStage.ADMIN_DASHBOARD)} />;
            case AppStage.ADMIN_TRANSACTION_LEDGER:
                return <MarketplaceAdminLedger transactions={transactions} onBack={() => setAppStage(AppStage.ADMIN_DASHBOARD)} />;
            default:
                return <WelcomeScreen onStart={handleStart} onViewHistory={() => {}} onManageProfile={() => {}} onGoToMarketplace={() => {}} onGoToAdminPortal={() => {}} onManageApiKey={()=>{}} hasProfile={false} hasHistory={false} apiKeySet={false} />;
        }
    };

    return (
        <div className="container mx-auto p-4 flex items-center justify-center min-h-screen">
            {renderStage()}
            <ApiKeyModal 
                isOpen={isApiKeyModalOpen} 
                onClose={() => setIsApiKeyModalOpen(false)}
                onSave={handleSaveApiKey}
                onClear={handleClearApiKey}
                currentKey={apiKey}
                errorMessage={apiKeyError}
            />
        </div>
    );
};

export default App;