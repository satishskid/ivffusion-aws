import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChatMessage, ProvisionalDiagnosisResult, GeneratedQuestion, PatientProfile, MetaSymptomQuestion } from '../types';
import { getInitialAssessmentAndQuestion, getProvisionalDiagnosis } from '../services/aiService';
import LoadingSpinner from './LoadingSpinner';
import { Icons } from '../constants';
import { 
  getAutocompleteSuggestions, 
  correctSymptomText, 
  getContextualExpansions,
  getCategorySuggestions
} from '../services/symptomAutocompleteService';

interface SymptomInputStageProps {
  patientProfile: PatientProfile | null;
  onNextStage: (provisionalDiagnosis: ProvisionalDiagnosisResult, initialSymptoms: string, chatHistory: ChatMessage[]) => void;
  initialSymptoms?: string;
  existingChatHistory?: ChatMessage[];
  onApiError: (error: unknown) => void;
}

const MIN_SYMPTOM_LENGTH = 10;
const MAX_SYMPTOM_LENGTH = 1000;

const SymptomInputStage: React.FC<SymptomInputStageProps> = ({ patientProfile, onNextStage, initialSymptoms = '', existingChatHistory = [], onApiError }) => {
  const [symptomsText, setSymptomsText] = useState<string>(initialSymptoms);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(existingChatHistory);
  const [userInput, setUserInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [currentMetaSymptomQuestions, setCurrentMetaSymptomQuestions] = useState<MetaSymptomQuestion[]>([]);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
  const [contextualExpansions, setContextualExpansions] = useState<string[]>([]);
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);
  const [showAutocomplete, setShowAutocomplete] = useState<boolean>(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<number>(-1);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [chatHistory, currentMetaSymptomQuestions]);
  
  // Autocomplete functionality
  const updateSuggestions = useCallback((input: string) => {
    if (!input.trim()) {
      setAutocompleteSuggestions([]);
      setContextualExpansions([]);
      setCategorySuggestions([]);
      setShowAutocomplete(false);
      return;
    }
    
    // Get basic autocomplete suggestions
    const basicSuggestions = getAutocompleteSuggestions(input);
    
    // Get contextual expansions for the last word
    const words = input.toLowerCase().split(/\s+/);
    const lastWord = words[words.length - 1];
    const expansions = getContextualExpansions(lastWord);
    
    // Get category suggestions based on existing text
    const existingSymptoms = input.split(/[.,;]+/).map(s => s.trim()).filter(s => s.length > 0);
    const categorySuggestions = getCategorySuggestions(existingSymptoms);
    
    // Combine all suggestions
    const allSuggestions = [...basicSuggestions, ...expansions, ...categorySuggestions];
    
    // Remove duplicates and limit
    const uniqueSuggestions = [...new Set(allSuggestions)].slice(0, 10);
    
    setAutocompleteSuggestions(basicSuggestions);
    setContextualExpansions(expansions);
    setCategorySuggestions(categorySuggestions);
    setShowAutocomplete(uniqueSuggestions.length > 0);
    setSelectedSuggestionIndex(-1);
  }, []);

  const handleSymptomTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setSymptomsText(value);
    
    // Update autocomplete suggestions
    updateSuggestions(value);
  };

  const getAllSuggestions = (): string[] => {
    const all = [...autocompleteSuggestions, ...contextualExpansions, ...categorySuggestions];
    return [...new Set(all)];
  };

  const handleAutocompleteSelect = (suggestion: string, type: string) => {
    const words = symptomsText.split(/\s+/);
    words[words.length - 1] = suggestion;
    const newText = words.join(' ');
    
    setSymptomsText(newText);
    setAutocompleteSuggestions([]);
    setContextualExpansions([]);
    setCategorySuggestions([]);
    setShowAutocomplete(false);
    setSelectedSuggestionIndex(-1);
    
    // Focus back on textarea
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showAutocomplete) return;
    
    const allSuggestions = getAllSuggestions();
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedSuggestionIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedSuggestionIndex(prev => 
          prev > 0 ? prev - 1 : allSuggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedSuggestionIndex >= 0 && allSuggestions.length > 0) {
          // Determine which category the suggestion belongs to
          const suggestion = allSuggestions[selectedSuggestionIndex];
          let type = 'basic';
          if (contextualExpansions.includes(suggestion)) type = 'contextual';
          else if (categorySuggestions.includes(suggestion)) type = 'category';
          
          handleAutocompleteSelect(suggestion, type);
        }
        break;
      case 'Escape':
        setShowAutocomplete(false);
        setSelectedSuggestionIndex(-1);
        break;
      case 'Tab':
        e.preventDefault();
        if (allSuggestions.length > 0) {
          const suggestion = allSuggestions[0];
          let type = 'basic';
          if (contextualExpansions.includes(suggestion)) type = 'contextual';
          else if (categorySuggestions.includes(suggestion)) type = 'category';
          
          handleAutocompleteSelect(suggestion, type);
        }
        break;
    }
  };

  const addMessageToChat = (sender: 'user' | 'ai' | 'system', text: string, isMetaSuggestion: boolean = false) => {
    const newMessage: ChatMessage = { 
      id: Date.now().toString() + Math.random().toString(), 
      sender, 
      text, 
      timestamp: new Date(),
      isMetaSuggestion 
    };
    setChatHistory(prev => [...prev, newMessage]);
    return newMessage;
  };

  const handleInitialSymptomSubmit = useCallback(async (symptoms: string) => {
    // Apply spelling corrections
    const correctedSymptoms = correctSymptomText(symptoms);
    
    const trimmedSymptoms = correctedSymptoms.trim();
    if (trimmedSymptoms.length < MIN_SYMPTOM_LENGTH) {
      setError(`Please provide a bit more detail. Your description should be at least ${MIN_SYMPTOM_LENGTH} characters long.`);
      return;
    }
    if (trimmedSymptoms.length > MAX_SYMPTOM_LENGTH) {
      setError(`Please summarize your symptoms in under ${MAX_SYMPTOM_LENGTH} characters. We can explore more details in the chat.`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setCurrentMetaSymptomQuestions([]);
    setShowAutocomplete(false);

    addMessageToChat('user', trimmedSymptoms);
    
    try {
        const aiResponse = await getInitialAssessmentAndQuestion(trimmedSymptoms, [], patientProfile || undefined);
        if (aiResponse && aiResponse.question) {
            addMessageToChat('ai', aiResponse.question);
            if (aiResponse.metaSymptomQuestions && aiResponse.metaSymptomQuestions.length > 0) {
                setCurrentMetaSymptomQuestions(aiResponse.metaSymptomQuestions);
            }
        } else {
            setError("I'm having a little trouble processing that. Could you please try rephrasing?");
            addMessageToChat('system', "Error: Could not get a response from AI for initial symptoms.");
        }
    } catch (err) {
        onApiError(err);
    }
    setIsLoading(false);
  }, [patientProfile, onApiError]); 

   useEffect(() => {
    if (initialSymptoms && existingChatHistory.length === 0) { 
      handleInitialSymptomSubmit(initialSymptoms);
    }
  }, [initialSymptoms, existingChatHistory.length, handleInitialSymptomSubmit]);


  const handleSendMessage = async (messageText?: string) => {
    const currentMessage = (messageText || userInput).trim();

    if (!currentMessage && chatHistory.length === 0) {
      handleInitialSymptomSubmit(symptomsText || currentMessage);
      setUserInput('');
      return;
    }
    if (!currentMessage) return;

    setIsLoading(true);
    setError(null);
    setCurrentMetaSymptomQuestions([]);
    setShowAutocomplete(false);
    
    const newUserMessage = addMessageToChat('user', currentMessage);
    const updatedChatHistoryForApi = [...chatHistory, newUserMessage]; 
    setUserInput('');

    const userMessagesCount = updatedChatHistoryForApi.filter(m => m.sender === 'user').length;
    
    try {
        if (userMessagesCount > 2) { 
            const diagnosisResult = await getProvisionalDiagnosis(updatedChatHistoryForApi, patientProfile || undefined);
            if (diagnosisResult) {
                addMessageToChat('ai', `${diagnosisResult.summaryForPatient} ${diagnosisResult.nextSteps || ''}`);
                if (diagnosisResult.condition || diagnosisResult.confidence !== 'insufficient information') {
                    const fullSymptomsText = updatedChatHistoryForApi.filter(m => m.sender === 'user').map(m => m.text).join('; ');
                    onNextStage(diagnosisResult, fullSymptomsText, updatedChatHistoryForApi);
                } else {
                    const nextQuestionResponse = await getInitialAssessmentAndQuestion(currentMessage, updatedChatHistoryForApi, patientProfile || undefined);
                    if (nextQuestionResponse?.question) {
                        addMessageToChat('ai', nextQuestionResponse.question);
                        if (nextQuestionResponse.metaSymptomQuestions && nextQuestionResponse.metaSymptomQuestions.length > 0) {
                            setCurrentMetaSymptomQuestions(nextQuestionResponse.metaSymptomQuestions);
                        }
                    } else {
                        addMessageToChat('ai', "I'm not sure what to ask next. Could you tell me a bit more about how you're feeling overall?");
                    }
                }
            } else {
                setError("I'm finding it difficult to form an assessment. Could we try discussing your symptoms again, perhaps with more detail?");
            }
        } else {
            const aiResponse = await getInitialAssessmentAndQuestion(currentMessage, updatedChatHistoryForApi, patientProfile || undefined);
            if (aiResponse && aiResponse.question) {
                addMessageToChat('ai', aiResponse.question);
                if (aiResponse.metaSymptomQuestions && aiResponse.metaSymptomQuestions.length > 0) {
                    setCurrentMetaSymptomQuestions(aiResponse.metaSymptomQuestions);
                }
            } else {
                setError("I'm having a little trouble with that. Could you perhaps rephrase or add more details?");
            }
        }
    } catch (err) {
        onApiError(err);
    }
    setIsLoading(false);
  };
  
  const handleMetaQuestionOptionClick = (questionPrompt: string, option: string) => {
    const responseText = `${questionPrompt} ${option}.`;
    setUserInput(prev => prev ? `${prev} ${responseText}` : responseText);
  };

  const handleVoiceInput = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Microphone access is not supported by your browser.");
      return;
    }
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);
      setError("Microphone access granted (simulated recording). Please type your symptoms as if spoken, then click Send or press Enter.");
      setTimeout(() => {
        setIsRecording(false);
        if (error === "Microphone access granted (simulated recording). Please type your symptoms as if spoken, then click Send or press Enter.") {
            setError(null);
        }
      }, 5000);
    } catch (err) {
      setError("Microphone access denied. Please enable microphone permissions in your browser settings.");
      console.error("Microphone access error:", err);
    }
  };

  const getAllSuggestionsMemo = getAllSuggestions();
  const hasBasicSuggestions = autocompleteSuggestions.length > 0;
  const hasContextualExpansions = contextualExpansions.length > 0;
  const hasCategorySuggestions = categorySuggestions.length > 0;


  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-2xl mx-auto flex flex-col" style={{minHeight: '70vh'}}>
      <h2 className="text-2xl font-semibold text-slate-700 mb-2 text-center">Symptom Checker</h2>
      <p className="text-sm text-slate-600 mb-6 text-center">
        {/* fix: Corrected property name from `pastHistory` to `medicalHistory` to match the `PatientProfile` type. */}
        {patientProfile && (patientProfile.age || patientProfile.medicalHistory || patientProfile.habits) ? "Thanks for sharing your profile. " : ""}
        Let's talk about how you're feeling. Describe your symptoms, and our AI assistant will ask some questions to understand your condition better.
      </p>

      {chatHistory.length === 0 && (
        <div className="mb-4 relative">
          <textarea
            ref={textareaRef}
            value={symptomsText}
            onChange={handleSymptomTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Please tell me about your main symptoms. For example, 'I've had a headache and felt tired for the last two days.'"
            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow custom-scrollbar"
            rows={4}
            disabled={isLoading || chatHistory.length > 0}
            aria-label="Initial symptom input"
            minLength={MIN_SYMPTOM_LENGTH}
            maxLength={MAX_SYMPTOM_LENGTH}
          />
          {showAutocomplete && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-slate-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {hasBasicSuggestions && (
                <>
                  <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50">Common Symptoms</div>
                  {autocompleteSuggestions.map((suggestion, index) => {
                    const globalIndex = getAllSuggestionsMemo.indexOf(suggestion);
                    return (
                      <div
                        key={`basic-${index}`}
                        className={`px-4 py-2 cursor-pointer hover:bg-blue-50 ${
                          globalIndex === selectedSuggestionIndex ? 'bg-blue-100' : ''
                        }`}
                        onClick={() => handleAutocompleteSelect(suggestion, 'basic')}
                      >
                        {suggestion}
                      </div>
                    );
                  })}
                </>
              )}
              
              {hasContextualExpansions && (
                <>
                  <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50">Contextual Expansions</div>
                  {contextualExpansions.map((suggestion, index) => {
                    const globalIndex = getAllSuggestionsMemo.indexOf(suggestion);
                    return (
                      <div
                        key={`contextual-${index}`}
                        className={`px-4 py-2 cursor-pointer hover:bg-blue-50 ${
                          globalIndex === selectedSuggestionIndex ? 'bg-blue-100' : ''
                        }`}
                        onClick={() => handleAutocompleteSelect(suggestion, 'contextual')}
                      >
                        {suggestion}
                      </div>
                    );
                  })}
                </>
              )}
              
              {hasCategorySuggestions && (
                <>
                  <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50">Related Symptoms</div>
                  {categorySuggestions.map((suggestion, index) => {
                    const globalIndex = getAllSuggestionsMemo.indexOf(suggestion);
                    return (
                      <div
                        key={`category-${index}`}
                        className={`px-4 py-2 cursor-pointer hover:bg-blue-50 ${
                          globalIndex === selectedSuggestionIndex ? 'bg-blue-100' : ''
                        }`}
                        onClick={() => handleAutocompleteSelect(suggestion, 'category')}
                      >
                        {suggestion}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}
          <div className="flex justify-between items-center mt-3">
            <button
              onClick={handleVoiceInput}
              className="p-2 text-blue-600 hover:text-blue-800 transition-colors flex items-center"
              disabled={isLoading || isRecording || chatHistory.length > 0}
              title="Record symptoms (simulated)"
            >
              <Icons.Microphone className="w-5 h-5 mr-2" />
              {isRecording ? 'Recording (Simulated)...' : 'Use Microphone'}
            </button>
            <button
              onClick={() => handleInitialSymptomSubmit(symptomsText)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors shadow hover:shadow-md flex items-center"
              disabled={isLoading || chatHistory.length > 0}
            >
              <Icons.Sparkles className="w-5 h-5 mr-2" />
              Start Conversation
            </button>
          </div>
        </div>
      )}

      {chatHistory.length > 0 && (
        <div className="flex-grow bg-slate-50 p-4 rounded-lg mb-4 overflow-y-auto custom-scrollbar h-64 md:h-96" aria-live="polite">
          {chatHistory.map((msg) => (
            <div key={msg.id} className={`mb-3 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-xl ${msg.sender === 'user' ? 'bg-blue-500 text-white rounded-br-none' : msg.sender === 'ai' ? (msg.isMetaSuggestion ? 'bg-transparent text-slate-600 text-sm' : 'bg-slate-200 text-slate-800 rounded-bl-none') : 'bg-red-100 text-red-700 text-sm'}`}>
                <p className="text-sm">{msg.text}</p>
                {!msg.isMetaSuggestion && <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-blue-100' : 'text-slate-500'} text-right`}>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>}
              </div>
            </div>
          ))}
          {currentMetaSymptomQuestions.length > 0 && !isLoading && (
            <div className="my-3 ml-2 space-y-3">
              {currentMetaSymptomQuestions.map((metaQ, index) => (
                <div key={index} className="p-3 bg-sky-50 border border-sky-200 rounded-lg">
                  <p className="text-sm font-medium text-sky-700 mb-2">{metaQ.prompt}</p>
                  <div className="flex flex-wrap gap-2">
                    {metaQ.options.map(option => (
                      <button
                        key={option}
                        onClick={() => handleMetaQuestionOptionClick(metaQ.prompt, option)}
                        className="bg-sky-100 text-sky-700 hover:bg-sky-200 text-xs font-medium px-2.5 py-1.5 rounded-full border border-sky-300 transition-colors"
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      )}
      
      {isLoading && <LoadingSpinner text="AI is thinking..." />}
      {error && <p role="alert" className="text-red-500 text-sm my-2 text-center">{error}</p>}

      {chatHistory.length > 0 && !isLoading && ( 
        <div className="mt-auto flex items-center border-t border-slate-200 pt-4">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
            placeholder="Type your answer here, or click suggestions above..."
            className="flex-grow p-3 border border-slate-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
            disabled={isLoading}
            aria-label="Chat input"
          />
          <button
            onClick={() => handleSendMessage()}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-r-lg transition-colors"
            disabled={isLoading || !userInput.trim()}
            aria-label="Send message"
          >
            <Icons.Send className="w-6 h-6"/>
          </button>
        </div>
      )}
    </div>
  );
};

export default SymptomInputStage;