# Primary Care AI Assistant - User Manual

## 📖 Table of Contents
1. [Introduction](#introduction)
2. [System Requirements](#system-requirements)
3. [Installation Guide](#installation-guide)
4. [Getting Started](#getting-started)
5. [Patient User Guide](#patient-user-guide)
6. [Physician User Guide](#physician-user-guide)
7. [Provider User Guide](#provider-user-guide)
8. [API Configuration](#api-configuration)
9. [Troubleshooting](#troubleshooting)
10. [FAQ](#faq)
11. [Support](#support)

## Introduction

The Primary Care AI Assistant is an advanced healthcare application designed to improve patient care through artificial intelligence. This manual provides comprehensive instructions for all user types: patients, physicians, and healthcare providers.

### Key Benefits
- **For Patients**: 24/7 access to preliminary health assessments
- **For Physicians**: Enhanced diagnostic support and reduced documentation time
- **For Providers**: Streamlined workflows and improved patient counseling

## System Requirements

### Minimum Requirements
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection
- Computer, tablet, or smartphone

### Recommended Specifications
- Latest version of Chrome, Firefox, Safari, or Edge
- Stable broadband internet connection
- Screen resolution of 1024x768 or higher

## Installation Guide

### For Developers/Administrators
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd primary-care-ai-assistant
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure API keys (see [API Configuration](#api-configuration))

4. Start the development environment:
   ```bash
   ./start-dev.sh
   ```

5. Access the application at http://localhost:5555

### For End Users
No installation is required for end users. Simply navigate to the hosted URL in your web browser.

## Getting Started

### First-Time Setup
1. Open your web browser and navigate to the application URL
2. Click on the gear icon in the top-right corner to access settings
3. Enter your Google Gemini API key when prompted
4. The application is now ready for use

### Navigation
The application features a clean, intuitive interface with clearly labeled sections:
- **Home**: Welcome screen and quick access to main features
- **Symptom Checker**: Patient-facing symptom assessment tool
- **Doctor's Console**: Physician clinical decision support
- **Pharmacy**: Medication interaction checking
- **Lab**: Lab test explanations
- **Settings**: API key configuration and preferences

## Patient User Guide

### Using the Symptom Checker
1. Navigate to the Symptom Checker section
2. Describe your symptoms in detail (minimum 10 characters)
3. Answer the AI's follow-up questions
4. Receive a preliminary assessment and next steps

### Features
- **Symptom Description**: Enter your main symptoms and concerns
- **Guided Questions**: AI asks relevant follow-up questions
- **Assessment Summary**: Preliminary understanding of your condition
- **Next Steps**: Recommendations for care

### Best Practices
- Be as detailed as possible when describing symptoms
- Answer questions honestly and thoroughly
- Note the timing and severity of symptoms
- Consider your medical history when responding

## Physician User Guide

### Symptom Assessment Workflow
1. Have the patient use the Symptom Checker or enter symptoms directly
2. Review the AI-generated questions and responses
3. Analyze the provisional diagnosis
4. Generate clinical notes and prescriptions as needed

### Doctor's Console Features
- **Provisional Diagnosis**: AI-generated preliminary diagnosis
- **Differential Diagnoses**: Alternative diagnostic possibilities
- **Clinical Notes**: Generate structured physician notes
- **Prescriptions**: Create prescriptions with patient education
- **Lab Recommendations**: Suggest relevant diagnostic tests

### Clinical Decision Support
The AI provides several layers of support:
1. **Initial Assessment**: Preliminary understanding of patient concerns
2. **Differential Diagnosis**: Multiple possible conditions with rationales
3. **Treatment Suggestions**: Evidence-based medication and test recommendations
4. **Follow-up Planning**: Questions for additional clarification

### Documentation Tools
- **Note Generation**: Automatically create clinical notes from conversations
- **Prescription Creation**: Generate structured prescriptions with dosing information
- **Patient Education**: Provide explanations in patient-friendly language

## Provider User Guide

### Pharmacy Insights
1. Navigate to the Pharmacy section
2. Enter current medications
3. Review potential drug interactions
4. Access patient counseling points

### Lab Test Explanations
1. Navigate to the Lab section
2. Enter lab test names
3. Receive simple explanations of test purposes and significance
4. Generate patient-friendly educational materials

### Workflow Integration
The provider tools are designed to integrate seamlessly with existing workflows:
- Quick access to medication interaction checking
- Instant lab test explanations
- Patient education materials generation

## API Configuration

### Google Gemini API
1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click the gear icon in the application
3. Enter your API key in the settings
4. The key is stored only in your browser's local storage

### Groq API
For local development, the Groq API key is pre-configured in the `.dev.vars` file.
For production deployment, configure the key as an environment variable in your hosting platform.

### API Key Security
- Keys are never transmitted to our servers
- Keys are stored only in the user's browser
- Keys can be cleared at any time through settings

## Troubleshooting

### Common Issues

#### Application Not Loading
1. Check your internet connection
2. Ensure you're using a modern browser
3. Clear your browser cache and cookies
4. Try accessing from an incognito/private window

#### API Key Errors
1. Verify your API key is correct
2. Check that your API key has proper permissions
3. Ensure your API key quota has not been exceeded

#### Feature Not Working
1. Check browser console for error messages (F12)
2. Ensure all required fields are filled
3. Refresh the page and try again

### Browser Compatibility
The application is tested and works best on:
- Chrome (latest version)
- Firefox (latest version)
- Safari (latest version)
- Edge (latest version)

## FAQ

### Is my health data stored or shared?
No. All data is processed in real-time and stored only in your browser's local storage. No data is transmitted to our servers or third parties.

### Do I need technical expertise to use this application?
No. The application is designed for ease of use by patients, physicians, and providers with no technical expertise required.

### How accurate is the AI diagnosis?
The AI provides preliminary assessments and suggestions only. It is not a replacement for professional medical diagnosis. Always consult with a qualified healthcare provider.

### What happens if I refresh the page?
Your current session data will be cleared. For ongoing assessments, it's recommended to complete the process in one session.

### Can I use this application on mobile devices?
Yes. The application is fully responsive and works on smartphones and tablets.

## Support

### Technical Support
For technical issues, please contact:
- Email: support@primarycareai.com
- Response time: Within 24 hours

### Feature Requests
We welcome suggestions for new features:
- Email: feedback@primarycareai.com
- GitHub: Submit issues on our repository

### Training and Implementation
For organizations implementing the application:
- Email: enterprise@primarycareai.com
- We offer training sessions and implementation support

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

## 🙌 Contributing

We welcome contributions from the community. Please see CONTRIBUTING.md for details on how to contribute.