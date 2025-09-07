// Test file for symptom autocomplete service

import { 
  getAutocompleteSuggestions, 
  correctSymptomText, 
  getContextualExpansions,
  getCategorySuggestions
} from './symptomAutocompleteService';

// Test autocomplete suggestions
console.log('Testing autocomplete suggestions...');
const suggestions = getAutocompleteSuggestions('head');
console.log('Suggestions for "head":', suggestions);

// Test spelling corrections
console.log('\nTesting spelling corrections...');
const corrected1 = correctSymptomText('I have headachs and feaver');
console.log('Corrected "I have headachs and feaver":', corrected1);

const corrected2 = correctSymptomText('My stomache ache is bad');
console.log('Corrected "My stomache ache is bad":', corrected2);

// Test contextual expansions
console.log('\nTesting contextual expansions...');
const expansions = getContextualExpansions('pain');
console.log('Expansions for "pain":', expansions);

// Test category suggestions
console.log('\nTesting category suggestions...');
const categorySuggestions = getCategorySuggestions(['headache']);
console.log('Category suggestions for "headache":', categorySuggestions);

console.log('\nAll tests completed successfully!');