# Primary Care AI Assistant

## 🏥 AI-Powered Healthcare Solution

The Primary Care AI Assistant is an innovative healthcare application that leverages cutting-edge artificial intelligence to provide comprehensive clinical decision support for primary care physicians, patients, and healthcare providers.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Contributor Covenant](https://img.shields.io/badge/Contributor%20Covenant-2.0-4baaaa.svg)](CODE_OF_CONDUCT.md)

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
- [Node.js](https://nodejs.org/) (v18 or later)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/): `npm install -g wrangler`
- **Google Gemini API Key:** Get one from [Google AI Studio](https://aistudio.google.com/app/apikey)
- **Groq API Key:** Get one from [GroqCloud](https://console.groq.com/keys)

> **Note**: This project has been pre-configured with a Groq API key for local development. 
> See [WELCOME.md](WELCOME.md) for quick start instructions.

### Installation
```bash
# Clone the repository
git clone https://github.com/satishskid/ivffusion-aws.git
cd primary-care-ai-assistant

# Install dependencies
npm install
```

### Quick Setup
```bash
# Set up the Groq API key (already configured in .dev.vars)
./set-groq-key.sh

# Start the development environment
./start-dev.sh

# Open your browser to http://localhost:5555
```

## 🏗️ Architecture Overview

### Technology Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend**: Cloudflare Pages Functions, TypeScript
- **AI Providers**: 
  - Google Gemini for complex clinical reasoning (Bring-Your-Own-Key)
  - Groq LPU™ for high-speed ancillary services (Pre-configured for development)

### System Components
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Patient UI    │    │ Physician Console│    │ Provider Tools  │
│ (Symptom Check) │    │ (Decision Supp.) │    │ (Pharm/Lab)     │
└─────────┬───────┘    └────────┬─────────┘    └────────┬────────┘
          │                     │                       │
          └─────────────────────┼───────────────────────┘
                                │
                    ┌───────────▼──────────┐
                    │   AI Proxy Layer     │
                    │ (Cloudflare Workers) │
                    └───────────┬──────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
┌───────▼────────┐    ┌────────▼────────┐    ┌─────────▼────────┐
│ Google Gemini  │    │     Groq LPU™   │    │    Analytics     │
│ (Complex AI)   │    │ (High-speed AI) │    │    (Optional)    │
└────────────────┘    └─────────────────┘    └──────────────────┘
```

## 📚 Documentation

### For Users
- [User Manual](USER_MANUAL.md) - Comprehensive guide for all stakeholders
- [Quick Start Guide](QUICK_START.md) - Getting started quickly
- [WELCOME.md](WELCOME.md) - Quick start information

### For Developers
- [Development Guide](DEVELOPMENT_GUIDE.md) - Complete development instructions
- [API Documentation](functions/api/[[path]].ts) - Backend API implementation
- [Component Documentation](src/) - Frontend components

### For Business Stakeholders
- [Investor Presentation](INVESTOR_PRESENTATION.md) - Business case and market opportunity
- [Cost Analysis](COST_ANALYSIS.md) - Detailed financial breakdown
- [Product Requirements](PRODUCT_REQUIREMENTS.md) - Detailed product specifications

### For Contributors
- [Contributing Guide](CONTRIBUTING.md) - How to contribute to the project
- [Code of Conduct](CODE_OF_CONDUCT.md) - Community guidelines
- [Security Policy](SECURITY.md) - Security practices and reporting

## 🛠️ Development Workflow

### Starting Development
```bash
# Start both development servers
./start-dev.sh

# Access the application at http://localhost:5555
```

### Stopping Development
```bash
# Stop both development servers
./stop-dev.sh
```

### Management Scripts
- `./menu.sh` - Interactive menu system
- `./project-status.sh` - Check project status
- `./verify-setup.sh` - Verify complete setup
- `./test-servers.sh` - Test server status

## 🔐 API Key Configuration

### Google Gemini API Key (Required for core features)
1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click the gear icon in the application
3. Enter your API key in the settings
4. The key is stored only in your browser's local storage

### Groq API Key (Pre-configured for development)
- For local development: Pre-configured in `.dev.vars`
- For production: Set as environment variable in your hosting platform

## 🧪 Testing

### Unit Tests
```bash
# Run unit tests
npm test
```

### Integration Tests
```bash
# Run integration tests
npm run test:integration
```

### End-to-End Tests
```bash
# Run end-to-end tests
npm run test:e2e
```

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

## 🤝 Contributing

We welcome contributions from the community! Please see our [Contributing Guide](CONTRIBUTING.md) for details on how to get started.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Update documentation
6. Submit a pull request

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before contributing.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🛡️ Security

We take security seriously. Please see our [Security Policy](SECURITY.md) for details on how to report vulnerabilities.

## 📞 Support

For technical support, please contact:
- Email: support@primarycareai.com
- GitHub Issues: [Submit an issue](https://github.com/satishskid/ivffusion-aws/issues)

## 📊 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a history of changes to this project.

## 🙌 Acknowledgments

- Thanks to all contributors who have helped shape this project
- Google Gemini for providing powerful AI capabilities
- Groq for high-speed inference capabilities
- Cloudflare for the excellent hosting platform