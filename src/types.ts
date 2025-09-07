
export enum AppStage {
  WELCOME,
  PATIENT_PROFILE, // New stage for collecting patient profile
  SYMPTOM_INPUT_CHAT,
  CLINIC_SELECTION,
  BOOKING_CONFIRMATION,
  DOCTOR_PATIENT_VIEW,
  INTERACTION_HISTORY, // New stage/view for past interactions
  PHARMACY_ORDER_VIEW, // New stage for pharmacy
  LAB_ORDER_VIEW,      // New stage for lab
  MARKETPLACE_WELCOME, // New: For businesses to start onboarding
  MARKETPLACE_ONBOARDING_FORM, // New: Form for business details
  PROVIDER_SUBSCRIPTION_SELECTION, // New: For providers to select their plan
  MARKETPLACE_CONFIRMATION, // New: Confirmation of submission
  ADMIN_DASHBOARD, // New: Admin portal main view
  ADMIN_FEE_MANAGEMENT, // New: Admin panel for B2B fees
  ADMIN_SUBSCRIPTION_TIERS, // New: View for provider subscription tiers
  ADMIN_TRANSACTION_LEDGER, // New: View for B2B transaction logs
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: Date;
  isMetaSuggestion?: boolean; 
}

export interface PatientProfile {
  name?: string; // Added patient's name
  age?: string; 
  medicalHistory?: string;
  habits?: string;
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  specialty: string;
  distance: string; 
  waitTime: string; 
  rating: number; 
  acceptsProvisionalCondition: (condition: string | null) => boolean;
  doctorName?: string;
  clinicLicense?: string;
}

export interface Appointment {
  clinic: Clinic;
  clinicId: string;
  dateTime: Date;
  patientSymptoms: string;
  provisionalDiagnosis: string | null;
  patientProfile?: PatientProfile;
}

export interface Medication {
  name: string;
  dosage: string;
  instructions: string;
  education: string;
  adherenceTips: string;
}

export interface TestRecommendation {
  name: string;
  reason: string;
  education: string;
}

export interface Prescription {
  medications: Medication[];
  tests: TestRecommendation[];
  generalAdvice: string;
  doctorNotes?: string; 
  doctorName?: string;
  clinicAddress?: string;
  clinicLicense?: string;
}

export interface ProvisionalDiagnosisResult {
  condition: string | null;
  confidence?: string; 
  summaryForPatient: string; 
  nextSteps?: string; 
}

export interface MetaSymptomQuestion {
  prompt: string; 
  options: string[]; 
}

export interface GeneratedQuestion {
  question: string; 
  isFinal?: boolean; 
  metaSymptomQuestions?: MetaSymptomQuestion[]; 
}

export enum PrescriptionTab {
  FORMAL = 'Formal Prescription',
  EDUCATION = 'Patient Education',
}

// For storing interaction history
export interface Episode {
  id: string;
  date: string; // ISO string
  patientName?: string; // From profile
  initialSymptomsSummary: string;
  provisionalDiagnosisSummary: string; // e.g., "Condition: Gastritis, Confidence: Medium"
  clinicName?: string; // If clinic was selected
  prescriptionSummary?: string; // e.g., "Meds: Amoxicillin. Tests: CBC."
}

// For Doctor's AI Assistance
export interface DoctorNoteSuggestion {
  suggestion: string; // The text of the suggestion
  type: 'autocomplete' | 'meta-finding'; // Type of suggestion
}

export interface DDxItem {
  condition: string; // Name of the differential diagnosis
  rationale: string; // Brief rationale for this DDx
}

export interface DDxActionSuggestedMedication {
  name: string;
  typicalDosage: string;
  typicalInstructions: string; // Brief instruction, main education generated later
}

export interface DDxActionSuggestedTest {
  name: string;
  reason: string; // Brief reason, main education generated later
}
export interface DDxActionSuggestion {
  suggestedMedications: DDxActionSuggestedMedication[];
  suggestedTests: DDxActionSuggestedTest[];
}

// For Marketplace Onboarding
export enum BusinessType {
  CLINIC = 'Clinic',
  LAB = 'Laboratory',
  PHARMACY = 'Pharmacy',
}

export interface MarketplaceApplication {
  businessType: BusinessType;
  businessName: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  website?: string;
  // Clinic specific
  clinicSpecialties?: string;
  doctorCount?: string; // Stored as string from input
  // Lab specific
  labTestTypes?: string;
  labCertifications?: string;
  // Pharmacy specific
  pharmacyServices?: string;
  prescriptionDelivery?: boolean;
  // Common
  regulatoryComplianceNotes: string;
  attestedCompliance: boolean;
  serviceRegion?: string;
  selectedTier?: string; // New: To store chosen subscription
}

// New types for Groq-powered features
export interface PharmacyInsights {
  interactions: string[];
  simplifiedSummary: string;
}

export interface LabTestExplanation {
  explanations: {
    name: string;
    explanation: string;
  }[];
}

// New types for Marketplace Admin
export enum FeeBasis {
  FIXED = 'Fixed Amount',
  PERCENTAGE = 'Percentage',
}

export interface FeeSetting {
  basis: FeeBasis;
  value: number;
  maxCap?: number;
}

export interface FeeSettings {
  consultation: FeeSetting;
  lab: FeeSetting;
  pharmacyNew: FeeSetting;
  pharmacyRefill: FeeSetting;
}

export interface SubscriptionTier {
  name: string;
  audience: string;
  price: string;
  features: string[];
  isPopular?: boolean;
}

// New types for B2B Transaction Logic
export enum TransactionType {
  CONSULTATION = 'Consultation Referral',
  LAB_REFERRAL = 'Lab Referral',
  PHARMACY_NEW = 'New Prescription',
  PHARMACY_REFILL = 'Prescription Refill',
}

export interface Transaction {
  id: string;
  timestamp: string; // ISO string
  type: TransactionType;
  chargedProviderName: string;
  baseAmount?: number; // e.g., the cost of the lab test
  feeCalculated: number; // The platform fee
  details: string; // e.g., "5% of ₹1200, capped at ₹150"
}
