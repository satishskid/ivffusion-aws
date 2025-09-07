// This file acts as the backend, deployed as a Cloudflare Worker.
// It is a multi-provider AI proxy.
// - Gemini routes use the user's BYOK key from the Authorization header.
// - Groq routes use the application's own GROQ_API_KEY from env secrets.

// Cloudflare Worker type definition
type PagesFunction<
  Env = { GROQ_API_KEY: string },
  Params extends string = any,
  Data extends Record<string, unknown> = Record<string, unknown>
> = (context: {
  request: Request;
  env: Env;
  params: Record<Params, string | string[]>;
  waitUntil: (promise: Promise<any>) => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
  data: Data;
}) => Response | Promise<Response>;

// --- Model Constants ---
const GEMINI_MODEL_TEXT = 'gemini-2.5-flash';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama3-8b-8192';

// --- Route Definitions ---
const routes: Record<string, { handler: Function, provider: 'gemini' | 'groq' }> = {
    '/api/symptom-checker/initial-assessment': { handler: handleInitialAssessment, provider: 'gemini' },
    '/api/symptom-checker/provisional-diagnosis': { handler: handleProvisionalDiagnosis, provider: 'gemini' },
    '/api/symptom-checker/doctor-notes': { handler: handleGenerateDoctorNotes, provider: 'gemini' },
    '/api/symptom-checker/suggest-tests': { handler: handleSuggestTests, provider: 'gemini' },
    '/api/symptom-checker/refine-diagnosis': { handler: handleRefineDiagnosis, provider: 'gemini' },
    '/api/symptom-checker/prescription-keywords': { handler: handleGeneratePrescriptionKeywords, provider: 'gemini' },
    '/api/symptom-checker/doctor-note-suggestions': { handler: handleGenerateDoctorNoteSuggestions, provider: 'gemini' },
    '/api/symptom-checker/differential-diagnoses': { handler: handleGenerateDifferentialDiagnoses, provider: 'gemini' },
    '/api/symptom-checker/ddx-actions': { handler: handleSuggestActionsForDDx, provider: 'gemini' },
    '/api/prescription/generate-full': { handler: handleGeneratePrescriptionWithEducation, provider: 'gemini' },
    '/api/doctor-aide/improve-notes': { handler: handleImproveNotes, provider: 'gemini' },
    '/api/doctor-aide/follow-up-questions': { handler: handleGenerateFollowUpQuestions, provider: 'gemini' },
    '/api/doctor-aide/explain-test': { handler: handleExplainTest, provider: 'gemini' },
    '/api/pharmacy/insights': { handler: handlePharmacyInsights, provider: 'groq' },
    '/api/lab/explanations': { handler: handleLabExplanations, provider: 'groq' },
};

// --- Main Request Handler ---
export const onRequest: PagesFunction = async ({ request, env }) => {
    if (request.method === 'OPTIONS') {
        return handleOptions(); // Handle CORS preflight
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const route = routes[path];

    if (request.method !== 'POST' || !route) {
        return jsonError('Not Found', 404);
    }

    try {
        const body = await request.json();
        let response;

        if (route.provider === 'gemini') {
            const apiKey = request.headers.get('Authorization')?.replace('Bearer ', '');
            if (!apiKey) {
                return jsonError('Gemini API key is required.', 401);
            }
            
            // Use direct API call instead of the @google/genai package to avoid compatibility issues
            response = await route.handler(apiKey, body);
        } else if (route.provider === 'groq') {
            const groqApiKey = env.GROQ_API_KEY;
            if (!groqApiKey) {
                return jsonError('Groq API key is not configured on the server.', 500);
            }
            response = await route.handler(groqApiKey, body);
        } else {
             response = jsonError('Invalid route configuration.', 500);
        }
        
        // Add CORS headers to the actual response
        return new Response(response.body, {
            status: response.status,
            headers: {
                ...response.headers,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'POST, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            }
        });

    } catch (error: any) {
        console.error(`Error in Cloudflare Worker for path ${path}:`, error.message);
        if (error.message && (error.message.includes('API key not valid') || error.message.includes('403'))) {
             return jsonError('The provided API Key is invalid or missing permissions.', 401);
        }
        return jsonError('An internal server error occurred.', 500);
    }
};

// --- Helpers ---
const jsonResponse = (data: any, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' }});
const textResponse = (data: string, status = 200) => new Response(data, { status, headers: { 'Content-Type': 'text/plain' }});
const jsonError = (message: string, status: number) => new Response(JSON.stringify({ error: message }), { status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }});
const handleOptions = () => {
    return new Response(null, {
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
    });
};

const callGroqApi = async (apiKey: string, prompt: string, isJson: boolean = true) => {
    const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            messages: [{ role: 'user', content: prompt }],
            model: GROQ_MODEL,
            temperature: 0.3,
            ...(isJson && { response_format: { type: 'json_object' } }),
        }),
    });
    if (!response.ok) throw new Error(`Groq API responded with status ${response.status}`);
    const data = await response.json();
    const content = data.choices[0].message.content;
    return isJson ? JSON.parse(content) : content;
};

// Use direct Google Gemini API instead of the @google/genai package
const callGeminiApi = async (apiKey: string, prompt: string, isJson: boolean = true) => {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL_TEXT}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                responseMimeType: isJson ? "application/json" : "text/plain"
            }
        }),
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        console.error(`Gemini API error: ${response.status} - ${errorText}`);
        throw new Error(`Gemini API responded with status ${response.status}: ${errorText}`);
    }
    
    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    if (isJson) {
        try {
            return JSON.parse(content);
        } catch (e) {
            console.error("Failed to parse JSON response from Gemini:", content);
            throw new Error("Failed to parse JSON response from Gemini API");
        }
    }
    
    return content;
};

// --- Gemini Handlers (Prompts) ---
async function handleInitialAssessment(apiKey: string, body: any) {
    const { symptoms, chatHistory = [], patientProfile } = body;
    let profileContext = patientProfile ? `The patient provides this profile - Age: ${patientProfile.age}, Medical History: ${patientProfile.medicalHistory || 'N/A'}, Habits: ${patientProfile.habits || 'N/A'}.` : 'No patient profile was provided.';
    const prompt = `You are a highly empathetic and clinically astute medical assistant AI. Your goal is to help a patient clarify their symptoms for a doctor. You must be gentle, reassuring, and precise.
Patient's initial symptoms: "${symptoms}".
${profileContext}
Acknowledge their input with warmth, then ask ONE clear, concise, and highly relevant follow-up question to gather more specific information. Use their profile to make the question more personalized. Your question should help differentiate potential causes.
Optionally, provide 1-2 "metaSymptomQuestions" with a prompt and 3-4 brief options.
Do NOT provide any diagnosis.
Your response MUST be a JSON object like this: { "question": "...", "metaSymptomQuestions": [{ "prompt": "...", "options": ["...", "..."] }] }`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleInitialAssessment:", error.message);
        return jsonError(`Failed to get initial assessment: ${error.message}`, 500);
    }
}

async function handleProvisionalDiagnosis(apiKey: string, body: any) {
    const { chatHistory, patientProfile } = body;
    const conversation = chatHistory.map((msg: any) => `${msg.sender}: ${msg.text}`).join('\n');
    let profileContext = patientProfile ? `Patient profile: Age ${patientProfile.age}, History: ${patientProfile.medicalHistory || 'N/A'}, Habits: ${patientProfile.habits || 'N/A'}` : '';
    const prompt = `Analyze this conversation: <conversation>${conversation}</conversation>.
Patient Profile: ${profileContext}
Provide a provisional assessment.
For 'summaryForPatient', be extra empathetic. Explain the reasoning in simple terms (e.g., 'Because you mentioned X, it could be related to Y...'). Crucially, end with a strong recommendation to see a doctor for a proper diagnosis. This is not a final diagnosis.
Your response MUST be a JSON object: { "condition": "string|null", "confidence": "low|medium|high", "summaryForPatient": "...", "nextSteps": "..." }`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleProvisionalDiagnosis:", error.message);
        return jsonError(`Failed to get provisional diagnosis: ${error.message}`, 500);
    }
}

async function handleGenerateDoctorNotes(apiKey: string, body: any) {
    const { symptoms, provisionalDiagnosis, patientProfile, testResultsSummary } = body;
    let profileContext = patientProfile ? `Patient Profile: Age ${patientProfile.age}, History: ${patientProfile.medicalHistory}` : '';
    const prompt = `Generate concise clinical notes for a doctor. Symptoms: "${symptoms}". Provisional diagnosis: "${provisionalDiagnosis}". ${profileContext}. ${testResultsSummary ? `Test results: "${testResultsSummary}"` : ''}. Output as plain text.`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, false);
        return textResponse(result);
    } catch (error: any) {
        console.error("Error in handleGenerateDoctorNotes:", error.message);
        return jsonError(`Failed to generate doctor notes: ${error.message}`, 500);
    }
}

async function handleGeneratePrescriptionWithEducation(apiKey: string, body: any) {
    const { provisionalDiagnosis, doctorSummaryForPrescription, doctorName, clinicAddress, clinicLicense } = body;
    const prompt = `Doctor's summary for patient with "${provisionalDiagnosis}" is: "${doctorSummaryForPrescription}". Generate a structured JSON prescription with "medications" (name, dosage, instructions, education, adherenceTips), "tests" (name, reason, education), "generalAdvice", and doctor/clinic info. Dr: ${doctorName}, Addr: ${clinicAddress}, Lic: ${clinicLicense}.`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleGeneratePrescriptionWithEducation:", error.message);
        return jsonError(`Failed to generate prescription: ${error.message}`, 500);
    }
}

async function handleSuggestTests(apiKey: string, body: any) {
    const prompt = `For provisional condition "${body.provisionalCondition}", suggest 1-2 common diagnostic tests. Return a JSON array of strings.`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleSuggestTests:", error.message);
        return jsonError(`Failed to suggest tests: ${error.message}`, 500);
    }
}

async function handleRefineDiagnosis(apiKey: string, body: any) {
    const { provisionalDiagnosis, testResultsSummary, patientProfile } = body;
    let profileContext = "";
    if (patientProfile) {
        profileContext = `The patient's profile is: Age ${patientProfile.age}, Medical History: ${patientProfile.medicalHistory || 'N/A'}.`;
    }
    const prompt = `A patient had a provisional diagnosis of "${provisionalDiagnosis}". ${profileContext} They have now provided the following summary of their test results: "${testResultsSummary}". Based on this new information, provide an updated or refined provisional assessment. Return JSON with the same structure as a provisional diagnosis, with keys "condition", "confidence", "summaryForPatient", and "nextSteps". Emphasize this is still provisional.`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleRefineDiagnosis:", error.message);
        return jsonError(`Failed to refine diagnosis: ${error.message}`, 500);
    }
}

async function handleGeneratePrescriptionKeywords(apiKey: string, body: any) {
    const prompt = `For diagnosis "${body.provisionalDiagnosis}" and notes "${body.currentDoctorSummary}", suggest 3-5 keywords. Return a JSON array of strings.`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleGeneratePrescriptionKeywords:", error.message);
        return jsonError(`Failed to generate prescription keywords: ${error.message}`, 500);
    }
}

async function handleGenerateDoctorNoteSuggestions(apiKey: string, body: any) {
    const prompt = `For diagnosis "${body.provisionalDiagnosis}" and note "${body.currentNote}", suggest notes. Return JSON: [{ "suggestion": "...", "type": "..." }].`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleGenerateDoctorNoteSuggestions:", error.message);
        return jsonError(`Failed to generate doctor note suggestions: ${error.message}`, 500);
    }
}

async function handleGenerateDifferentialDiagnoses(apiKey: string, body: any) {
    const { patientSymptoms, provisionalDiagnosis, doctorInitialNotes, patientProfile } = body;
    let profileContext = patientProfile ? `Patient profile: Age ${patientProfile.age}, History: ${patientProfile.medicalHistory || 'N/A'}, Habits: ${patientProfile.habits || 'N/A'}` : 'No patient profile was provided.';
    const prompt = `Act as a seasoned clinical decision support AI. Given:
- Symptoms: "${patientSymptoms}"
- Initial AI Assessment: "${provisionalDiagnosis}"
- Doctor's Notes: "${doctorInitialNotes}"
- Patient Profile: ${profileContext}
Generate 2-4 plausible differential diagnoses. For each, provide a concise 'rationale' explaining why it's a consideration, explicitly referencing the provided data. Prioritize common conditions.
Your response MUST be a JSON array of objects: [{ "condition": "...", "rationale": "..." }]`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleGenerateDifferentialDiagnoses:", error.message);
        return jsonError(`Failed to generate differential diagnoses: ${error.message}`, 500);
    }
}

async function handleSuggestActionsForDDx(apiKey: string, body: any) {
    const { selectedDDx, patientProfile } = body;
    let profileContext = patientProfile ? `Consider the patient's profile: Age ${patientProfile.age}, History: ${patientProfile.medicalHistory || 'N/A'}` : '';
    const prompt = `For the working diagnosis of "${selectedDDx}", suggest a practical, evidence-based action plan for a primary care setting. ${profileContext}.
Return a JSON object with 'suggestedMedications' (1-2 common, first-line options with name, typicalDosage, typicalInstructions) and 'suggestedTests' (1-2 high-value diagnostic tests with name and reason).
Example JSON: { "suggestedMedications": [...], "suggestedTests": [...] }`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleSuggestActionsForDDx:", error.message);
        return jsonError(`Failed to suggest actions for DDx: ${error.message}`, 500);
    }
}

async function handleImproveNotes(apiKey: string, body: any) {
    const { currentNotes } = body;
    const prompt = `You are an expert medical scribe. Review the following doctor's notes and improve them for clarity, conciseness, and use of standard medical terminology. Do not add new medical information, only refine the existing text. The output should be the improved notes as plain text. Original notes: "${currentNotes}"`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, false);
        return textResponse(result);
    } catch (error: any) {
        console.error("Error in handleImproveNotes:", error.message);
        return jsonError(`Failed to improve notes: ${error.message}`, 500);
    }
}

async function handleGenerateFollowUpQuestions(apiKey: string, body: any) {
    const { currentNotes, diagnosis } = body;
    const prompt = `Based on the provisional diagnosis of "${diagnosis}" and the doctor's notes: "${currentNotes}", suggest 2-3 concise follow-up questions the doctor could ask the patient to further clarify the situation. Return the questions as a JSON array of strings. Example: ["Have you noticed any swelling in your ankles?", "Does the pain get worse after eating?"]`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, true);
        return jsonResponse(result);
    } catch (error: any) {
        console.error("Error in handleGenerateFollowUpQuestions:", error.message);
        return jsonError(`Failed to generate follow-up questions: ${error.message}`, 500);
    }
}

async function handleExplainTest(apiKey: string, body: any) {
    const { testName } = body;
    const prompt = `Provide a simple, patient-friendly explanation for the following medical lab test: "${testName}". The explanation should be concise (2-3 sentences) and easy to understand. Output as plain text.`;
    
    try {
        const result = await callGeminiApi(apiKey, prompt, false);
        return textResponse(result);
    } catch (error: any) {
        console.error("Error in handleExplainTest:", error.message);
        return jsonError(`Failed to explain test: ${error.message}`, 500);
    }
}


// --- Groq Handlers (Prompts) ---
async function handlePharmacyInsights(apiKey: string, body: any) {
    const medListString = body.medications.map((m: any) => `${m.name} (${m.dosage})`).join(', ');
    const prompt = `Patient is prescribed: ${medListString}. Identify common drug-drug interactions and write a simplified summary for the patient. Provide response as a valid JSON object: { "interactions": ["string"], "simplifiedSummary": "string" }`;
    const result = await callGroqApi(apiKey, prompt);
    return jsonResponse(result);
}

async function handleLabExplanations(apiKey: string, body: any) {
    const testListString = body.tests.map((t: any) => t.name).join(', ');
    const prompt = `Patient has these lab tests: ${testListString}. For EACH test, provide a simple, one-sentence explanation. Provide response as a valid JSON object: { "explanations": [ { "name": "Test Name", "explanation": "Simple explanation." } ] }`;
    const result = await callGroqApi(apiKey, prompt);
    return jsonResponse(result);
}