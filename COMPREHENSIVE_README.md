# Primary Care AI Assistant

## 🏥 Comprehensive Healthcare Solution

The Primary Care AI Assistant is an innovative healthcare application that leverages cutting-edge artificial intelligence to provide comprehensive clinical decision support for primary care physicians, patients, and healthcare providers.

## 🎯 Key Features

### For Patients
- **Symptom Checker**: Describe your symptoms and receive guided questions to help clarify your condition
- **Health Education**: Receive easy-to-understand explanations of medical conditions and treatments
- **Appointment Preparation**: Generate questions to ask your doctor during visits

### For Primary Care Physicians
- **Clinical Decision Support**: AI-powered assistance for differential diagnoses and treatment recommendations
- **Note Generation**: Automatically generate clinical notes from patient conversations
- **Prescription Assistance**: Create structured prescriptions with patient education
- **Lab Test Insights**: Get explanations for lab tests and their significance

### For Healthcare Providers
- **Pharmacy Insights**: Identify potential drug interactions and provide patient counseling points
- **Workflow Optimization**: Streamline documentation and decision-making processes
- **Quality Metrics**: Support evidence-based care delivery

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or later)
- npm package manager
- Google Gemini API Key
- Groq API Key

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd primary-care-ai-assistant

# Install dependencies
npm install
```

### Configuration
1. Obtain your Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Obtain your Groq API Key from [GroqCloud](https://console.groq.com/keys)
3. Configure the API keys in the application settings

### Development Setup
```bash
# Start development environment
./start-dev.sh

# Access the application at http://localhost:5555
```

## 🏗️ Architecture Overview

### Technology Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend**: Cloudflare Pages Functions, TypeScript
- **AI Providers**: 
  - Google Gemini for complex clinical reasoning
  - Groq LPU™ for high-speed ancillary services

### System Components
1. **Patient Interface**: Symptom checker and health education
2. **Physician Console**: Clinical decision support and documentation tools
3. **Provider Tools**: Pharmacy insights and lab test explanations
4. **API Layer**: Secure proxy for AI provider interactions

## 🔧 Usage Guide

### For Patients
1. Navigate to the Symptom Checker
2. Describe your symptoms in detail
3. Answer the AI's follow-up questions
4. Receive a preliminary assessment and next steps

### For Physicians
1. Use the Symptom Checker to gather patient information
2. Review the AI-generated provisional diagnosis
3. Generate clinical notes and prescriptions
4. Access differential diagnosis suggestions

### For Providers
1. Utilize the Pharmacy view for medication interaction checks
2. Use the Lab view for test explanations
3. Provide enhanced patient counseling

## 🛡️ Security & Privacy

### Data Protection
- All patient data is stored locally in the browser
- No patient information is sent to our servers
- API keys are stored only in the user's browser

### Compliance
- Designed with HIPAA considerations in mind
- No data is collected or stored by the application
- All processing occurs in real-time

## 📈 Benefits

### For Patients
- 24/7 access to preliminary health assessments
- Better preparation for doctor visits
- Improved health literacy

### For Physicians
- Reduced documentation time
- Enhanced diagnostic support
- Improved patient engagement

### For Healthcare Systems
- Streamlined workflows
- Reduced administrative burden
- Enhanced quality of care

## 🤝 Support

For technical support, please contact:
- Email: support@primarycareai.com
- Documentation: See docs/ directory

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙌 Contributing

We welcome contributions from the community. Please see CONTRIBUTING.md for details on how to contribute.