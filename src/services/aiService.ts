import { ProvisionalDiagnosisResult, GeneratedQuestion, Prescription, DoctorNoteSuggestion, DDxItem, DDxActionSuggestion, PharmacyInsights, LabTestExplanation, Medication, TestRecommendation } from '../types';
import { loadApiKey, clearApiKey } from './apiKeyService';

const BACKEND_URL = '/api'; // Relative URL for the backend proxy (Cloudflare Worker)

export class ApiKeyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiKeyError';
  }
}

// Generic API call handler
const makeApiCall = async <T,>(endpoint: string, body: object, errorMessage: string, errorValue: any, requiresAuth: boolean = true): Promise<T> => {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  
  if (requiresAuth) {
    const apiKey = loadApiKey();
    if (!apiKey) {
      console.error("API Key not found for authenticated request. Please set it in the application settings.");
      throw new ApiKeyError("API Key is not set. Please enter your key to proceed.");
    }
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  try {
    const response = await fetch(`${BACKEND_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (requiresAuth && (response.status === 401 || response.status === 403)) {
      const errorBody = await response.json().catch(() => ({ error: 'Your API Key is invalid or unauthorized.' }));
      console.error("API Key is invalid or unauthorized. Clearing key.");
      clearApiKey();
      throw new ApiKeyError(errorBody.error || "Your API Key is invalid. Please enter a new one.");
    }

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({ error: 'Failed to parse error response' }));
        console.error(`${errorMessage}: Server responded with status ${response.status}`, errorBody);
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Handle text responses
    if (endpoint.includes('doctor-notes') || endpoint.includes('improve-notes') || endpoint.includes('explain-test')) {
        return await response.text() as T;
    }

    return await response.json();
  } catch (error) {
    console.error(`${errorMessage}:`, error);
    if (error instanceof ApiKeyError) {
      throw error; // Re-throw to be handled by the UI
    }
    // For other errors, return the predefined errorValue
    return errorValue;
  }
};


// --- Gemini (BYOK) Powered Functions ---

export const getInitialAssessmentAndQuestion = async (symptoms: string, chatHistory: any[], patientProfile?: any): Promise<GeneratedQuestion | null> => {
    return makeApiCall<GeneratedQuestion | null>(
        '/symptom-checker/initial-assessment',
        { symptoms, chatHistory, patientProfile },
        'Error getting initial assessment from backend',
        { question: "I'm having trouble connecting to my services right now. Could you please try rephrasing, or we can try again in a moment?" }
    );
};

export const getProvisionalDiagnosis = async (chatHistory: any[], patientProfile?: any): Promise<ProvisionalDiagnosisResult | null> => {
    return makeApiCall<ProvisionalDiagnosisResult | null>(
        '/symptom-checker/provisional-diagnosis',
        { chatHistory, patientProfile },
        'Error getting provisional diagnosis from backend',
        { condition: "Error processing diagnosis", confidence: "error", summaryForPatient: "I'm sorry, I couldn't generate a provisional assessment due to a connection issue. Consulting a doctor is recommended.", nextSteps: "Please try again later or seek direct medical advice." }
    );
};

export const suggestTestsBasedOnCondition = async (provisionalCondition: string): Promise<string[] | null> => {
    return makeApiCall<string[] | null>(
        '/symptom-checker/suggest-tests',
        { provisionalCondition },
        'Error suggesting tests from backend',
        []
    );
};

export const refineDiagnosisWithTestResults = async (provisionalDiagnosis: string, testResultsSummary: string, patientProfile?: any): Promise<ProvisionalDiagnosisResult | null> => {
     return makeApiCall<ProvisionalDiagnosisResult | null>(
        '/symptom-checker/refine-diagnosis',
        { provisionalDiagnosis, testResultsSummary, patientProfile },
        'Error refining diagnosis from backend',
        { condition: provisionalDiagnosis, confidence: 'unchanged', summaryForPatient: "Thank you for uploading your test results. While I had trouble processing them with AI, your doctor will review them carefully.", nextSteps: "Please ensure your doctor reviews these results during your consultation." }
    );
};

export const generateDoctorNotes = async (symptoms: string, provisionalDiagnosis: string, patientProfile?: any, testResultsSummary?: string | null): Promise<string | null> => {
    return makeApiCall<string | null>(
        '/symptom-checker/doctor-notes',
        { symptoms, provisionalDiagnosis, patientProfile, testResultsSummary },
        'Error generating doctor notes from backend',
        "Could not generate doctor notes due to a connection error."
    );
};

export const generatePrescriptionKeywords = async (provisionalDiagnosis: string, currentDoctorSummary: string): Promise<string[] | null> => {
     return makeApiCall<string[] | null>(
        '/symptom-checker/prescription-keywords',
        { provisionalDiagnosis, currentDoctorSummary },
        'Error generating prescription keywords from backend',
        []
    );
};

export const generateDoctorNoteSuggestions = async (currentNote: string, provisionalDiagnosis: string, patientProfile?: any): Promise<DoctorNoteSuggestion[] | null> => {
    return makeApiCall<DoctorNoteSuggestion[] | null>(
        '/symptom-checker/doctor-note-suggestions',
        { currentNote, provisionalDiagnosis, patientProfile },
        'Error generating doctor note suggestions from backend',
        []
    );
};

export const generateDifferentialDiagnoses = async (patientSymptoms: string, provisionalDiagnosis: string, doctorInitialNotes: string, patientProfile?: any): Promise<DDxItem[] | null> => {
     return makeApiCall<DDxItem[] | null>(
        '/symptom-checker/differential-diagnoses',
        { patientSymptoms, provisionalDiagnosis, doctorInitialNotes, patientProfile },
        'Error generating differential diagnoses from backend',
        null
    );
};

export const suggestActionsForDDx = async (selectedDDx: string, patientProfile?: any): Promise<DDxActionSuggestion | null> => {
    return makeApiCall<DDxActionSuggestion | null>(
        '/symptom-checker/ddx-actions',
        { selectedDDx, patientProfile },
        'Error suggesting actions for DDx from backend',
        { suggestedMedications: [], suggestedTests: [] }
    );
};

export const generatePrescriptionWithEducation = async (provisionalDiagnosis: string, doctorSummaryForPrescription: string, doctorName?: string, clinicAddress?: string, clinicLicense?: string): Promise<Prescription | null> => {
    return makeApiCall<Prescription | null>(
        '/prescription/generate-full',
        { provisionalDiagnosis, doctorSummaryForPrescription, doctorName, clinicAddress, clinicLicense },
        'Error generating prescription from backend',
        null
    );
};

export const improveDoctorNotes = async (currentNotes: string): Promise<string | null> => {
    return makeApiCall<string | null>(
        '/doctor-aide/improve-notes',
        { currentNotes },
        'Error improving doctor notes from backend',
        null
    );
};

export const generateFollowUpQuestions = async (currentNotes: string, diagnosis: string): Promise<string[] | null> => {
    return makeApiCall<string[] | null>(
        '/doctor-aide/follow-up-questions',
        { currentNotes, diagnosis },
        'Error generating follow-up questions from backend',
        []
    );
};

export const getLabTestExplanationForDoctor = async (testName: string): Promise<string | null> => {
    return makeApiCall<string | null>(
        '/doctor-aide/explain-test',
        { testName },
        'Error getting lab test explanation from backend',
        "Could not retrieve an explanation at this time."
    );
};


// --- Groq (App Key) Powered Functions ---

export const getPharmacyInsights = async (medications: Medication[]): Promise<PharmacyInsights | null> => {
    const medicationList = medications.map(m => ({ name: m.name, dosage: m.dosage }));
    return makeApiCall<PharmacyInsights | null>(
        '/pharmacy/insights',
        { medications: medicationList },
        'Error getting pharmacy insights from backend',
        null,
        false // This call does not require the user's API key
    );
};

export const getLabTestExplanations = async (tests: TestRecommendation[]): Promise<LabTestExplanation | null> => {
    const testList = tests.map(t => ({ name: t.name }));
    return makeApiCall<LabTestExplanation | null>(
        '/lab/explanations',
        { tests: testList },
        'Error getting lab test explanations from backend',
        null,
        false // This call does not require the user's API key
    );
};