// Symptom autocomplete service with intelligent suggestions

// Common symptoms for autocomplete suggestions
export const COMMON_SYMPTOMS = [
  'headache', 'fever', 'cough', 'fatigue', 'nausea', 'dizziness', 'chest pain', 'shortness of breath',
  'abdominal pain', 'back pain', 'joint pain', 'muscle pain', 'sore throat', 'runny nose', 'congestion',
  'diarrhea', 'constipation', 'vomiting', 'rash', 'itching', 'swelling', 'numbness', 'tingling',
  'blurry vision', 'earache', 'toothache', 'weight loss', 'weight gain', 'loss of appetite',
  'insomnia', 'excessive sleepiness', 'anxiety', 'depression', 'memory problems', 'difficulty concentrating',
  'chills', 'sweating', 'weakness', 'palpitations', 'bruising', 'bleeding', 'jaundice', 'itching',
  'urinary frequency', 'urinary urgency', 'blood in urine', 'difficulty urinating',
  'joint stiffness', 'muscle weakness', 'tremors', 'seizures',
  'confusion', 'hallucinations', 'mood swings', 'irritability',
  'hair loss', 'nail changes', 'skin dryness', 'excessive sweating',
  'appetite increase', 'thirst increase', 'frequent infections', 'slow healing',
  'menstrual changes', 'erectile dysfunction', 'libido changes'
];

// Symptom corrections and expansions
export const SYMPTOM_CORRECTIONS: Record<string, string> = {
  'headachs': 'headaches',
  'feaver': 'fever',
  'cought': 'cough',
  'tired': 'fatigue',
  'tiredness': 'fatigue',
  'stomach ache': 'abdominal pain',
  'belly pain': 'abdominal pain',
  'bellyache': 'abdominal pain',
  'stomach pain': 'abdominal pain',
  'backache': 'back pain',
  'joint ache': 'joint pain',
  'muscle ache': 'muscle pain',
  'sore throat': 'sore throat',
  'runny nose': 'runny nose',
  'stuffy nose': 'congestion',
  'blocked nose': 'congestion',
  'throwing up': 'vomiting',
  'skin rash': 'rash',
  'itchy': 'itching',
  'swolen': 'swelling',
  'numb': 'numbness',
  'pins and needles': 'tingling',
  'blurry': 'blurry vision',
  'ear ache': 'earache',
  'tooth ache': 'toothache',
  'cant sleep': 'insomnia',
  'sleepy': 'excessive sleepiness',
  'worried': 'anxiety',
  'sad': 'depression',
  'forgetful': 'memory problems',
  'cant focus': 'difficulty concentrating',
  'chills and fever': 'fever with chills',
  'breathless': 'shortness of breath',
  'heart racing': 'palpitations',
  'pee often': 'urinary frequency',
  'pee burning': 'difficulty urinating',
  'pee blood': 'blood in urine',
  'shaking': 'tremors',
  'mixed up': 'confusion',
  'see things': 'hallucinations',
  'hair falling': 'hair loss',
  'nails changing': 'nail changes',
  'always thirsty': 'thirst increase',
  'always hungry': 'appetite increase',
  'getting sick': 'frequent infections',
  'wounds slow': 'slow healing',
  'period changes': 'menstrual changes',
  'cant get hard': 'erectile dysfunction',
  'no interest': 'libido changes'
};

// Symptom categories for contextual suggestions
export const SYMPTOM_CATEGORIES: Record<string, string[]> = {
  'respiratory': ['cough', 'shortness of breath', 'runny nose', 'congestion', 'sore throat', 'wheezing'],
  'gastrointestinal': ['abdominal pain', 'nausea', 'vomiting', 'diarrhea', 'constipation', 'loss of appetite'],
  'neurological': ['headache', 'dizziness', 'numbness', 'tingling', 'confusion', 'seizures', 'memory problems'],
  'musculoskeletal': ['back pain', 'joint pain', 'muscle pain', 'joint stiffness', 'muscle weakness'],
  'cardiovascular': ['chest pain', 'palpitations', 'shortness of breath'],
  'dermatological': ['rash', 'itching', 'swelling', 'hair loss', 'nail changes'],
  'psychological': ['anxiety', 'depression', 'mood swings', 'irritability', 'hallucinations'],
  'general': ['fever', 'fatigue', 'chills', 'sweating', 'weight loss', 'weight gain']
};

// Contextual phrases that can help expand symptoms
export const CONTEXTUAL_PHRASES: Record<string, string[]> = {
  'pain': ['sharp', 'dull', 'throbbing', 'constant', 'intermittent', 'worsening', 'improving'],
  'fever': ['low-grade', 'high-grade', 'with chills', 'persistent', 'intermittent'],
  'cough': ['dry', 'productive', 'with blood', 'worsening at night', 'with wheezing'],
  'headache': ['migraine-like', 'tension-type', 'throbbing', 'one-sided', 'with nausea'],
  'fatigue': ['severe', 'persistent', 'worsening', 'with weakness', 'affecting daily activities'],
  'shortness of breath': ['at rest', 'with exertion', 'sudden onset', 'progressive', 'with chest pain']
};

/**
 * Get autocomplete suggestions based on current input
 * @param input The current text input
 * @returns Array of suggested symptoms
 */
export const getAutocompleteSuggestions = (input: string): string[] => {
  if (!input.trim()) return [];
  
  const words = input.toLowerCase().split(/\s+/);
  const lastWord = words[words.length - 1];
  
  if (lastWord.length < 2) return [];
  
  // Check for exact matches first
  const exactMatches = COMMON_SYMPTOMS.filter(symptom => 
    symptom.toLowerCase().startsWith(lastWord)
  );
  
  // Check for fuzzy matches
  const fuzzyMatches = COMMON_SYMPTOMS.filter(symptom => 
    symptom.toLowerCase().includes(lastWord) && !exactMatches.includes(symptom)
  );
  
  // Combine and limit results
  const suggestions = [...exactMatches, ...fuzzyMatches].slice(0, 8);
  
  // Check for corrections
  const corrections = Object.keys(SYMPTOM_CORRECTIONS)
    .filter(misspelling => misspelling.startsWith(lastWord))
    .map(misspelling => SYMPTOM_CORRECTIONS[misspelling])
    .slice(0, 3);
  
  return [...suggestions, ...corrections];
};

/**
 * Get contextual expansions for a symptom
 * @param symptom The symptom to expand
 * @returns Array of contextual expansions
 */
export const getContextualExpansions = (symptom: string): string[] => {
  const expansions: string[] = [];
  
  // Check for contextual phrases
  Object.keys(CONTEXTUAL_PHRASES).forEach(key => {
    if (symptom.toLowerCase().includes(key)) {
      CONTEXTUAL_PHRASES[key].forEach(phrase => {
        expansions.push(`${symptom} ${phrase}`);
      });
    }
  });
  
  return expansions.slice(0, 5);
};

/**
 * Correct common misspellings in symptom text
 * @param text The text to correct
 * @returns Corrected text
 */
export const correctSymptomText = (text: string): string => {
  let correctedText = text;
  
  // Apply corrections
  Object.keys(SYMPTOM_CORRECTIONS).forEach(misspelling => {
    const correction = SYMPTOM_CORRECTIONS[misspelling];
    // Use word boundaries to avoid partial matches
    const regex = new RegExp(`\\b${misspelling}\\b`, 'gi');
    correctedText = correctedText.replace(regex, correction);
  });
  
  return correctedText;
};

/**
 * Get category-based suggestions based on existing symptoms
 * @param existingSymptoms Array of already mentioned symptoms
 * @returns Array of related symptoms from the same category
 */
export const getCategorySuggestions = (existingSymptoms: string[]): string[] => {
  const suggestions: string[] = [];
  const mentionedCategories = new Set<string>();
  
  // Find categories of existing symptoms
  existingSymptoms.forEach(symptom => {
    Object.keys(SYMPTOM_CATEGORIES).forEach(category => {
      if (SYMPTOM_CATEGORIES[category].some(s => symptom.toLowerCase().includes(s))) {
        mentionedCategories.add(category);
      }
    });
  });
  
  // Convert Set to Array for iteration
  const categoriesArray = Array.from(mentionedCategories);
  
  // Suggest related symptoms from the same categories
  categoriesArray.forEach(category => {
    const categorySymptoms = SYMPTOM_CATEGORIES[category];
    const newSuggestions = categorySymptoms.filter(
      symptom => !existingSymptoms.some(existing => existing.toLowerCase().includes(symptom))
    );
    suggestions.push(...newSuggestions);
  });
  
  // Remove duplicates and limit results
  const uniqueSuggestions = Array.from(new Set(suggestions));
  return uniqueSuggestions.slice(0, 5);
};

export default {
  COMMON_SYMPTOMS,
  SYMPTOM_CORRECTIONS,
  SYMPTOM_CATEGORIES,
  CONTEXTUAL_PHRASES,
  getAutocompleteSuggestions,
  getContextualExpansions,
  correctSymptomText,
  getCategorySuggestions
};