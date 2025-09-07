
import React, { useState, useEffect } from 'react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (key: string) => void;
  onClear: () => void;
  currentKey: string | null;
  errorMessage?: string | null;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave, onClear, currentKey, errorMessage }) => {
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    if (isOpen) {
      setApiKey(currentKey || '');
    }
  }, [currentKey, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (apiKey.trim()) {
      onSave(apiKey.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h3 className="text-xl font-semibold text-slate-700">Manage Your API Key</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
            <p className="text-sm text-slate-600">
                To provide AI-powered assistance, this application uses the Google Gemini API. By providing your own API key, you have full transparency and control over your usage and costs.
            </p>
            <p className="text-sm text-slate-600">
                Your key is stored securely in your browser's local storage and is sent to our secure backend proxy to be forwarded to Google's servers. It is never stored by us.
            </p>
            <div>
                <label htmlFor="api-key-input" className="block text-sm font-medium text-slate-700 mb-1">
                    Google Gemini API Key
                </label>
                <input
                    id="api-key-input"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter your API key here"
                    className="w-full p-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
                 {errorMessage && <p className="text-red-500 text-sm mt-2">{errorMessage}</p>}
                <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                >
                    Get your free API key from Google AI Studio &rarr;
                </a>
            </div>
        </div>
        <div className="flex justify-between items-center p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg">
           {currentKey && (
             <button
                onClick={onClear}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
            >
                Clear Key
            </button>
           )}
           <div className="flex gap-3 ml-auto">
             <button 
                onClick={onClose} 
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave} 
                disabled={!apiKey.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg disabled:bg-slate-400 disabled:cursor-not-allowed"
              >
                Save Key
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;
