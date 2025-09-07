# Contributing to Primary Care AI Assistant

Thank you for your interest in contributing to the Primary Care AI Assistant! We welcome contributions from the community to help improve this healthcare application.

## 📋 Table of Contents
1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [How to Contribute](#how-to-contribute)
4. [Development Setup](#development-setup)
5. [Coding Standards](#coding-standards)
6. [Pull Request Process](#pull-request-process)
7. [Reporting Issues](#reporting-issues)
8. [Community](#community)

## Code of Conduct

This project adheres to the Contributor Covenant [code of conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to support@primarycareai.com.

## Getting Started

1. Fork the repository on GitHub
2. Clone your fork locally
3. Set up the development environment (see [Development Setup](#development-setup))
4. Create a new branch for your feature or bug fix
5. Make your changes
6. Submit a pull request

## How to Contribute

### Types of Contributions

1. **Bug Reports**: Help us identify and fix issues
2. **Feature Requests**: Suggest new functionality
3. **Code Contributions**: Implement new features or fix bugs
4. **Documentation**: Improve documentation and user guides
5. **Testing**: Help test new features and report issues
6. **Translations**: Help make the application available in more languages

### Areas for Contribution

1. **Frontend Development**: React/TypeScript components
2. **Backend Development**: Cloudflare Functions
3. **AI Integration**: Improving AI prompts and responses
4. **UI/UX Design**: Enhancing the user interface
5. **Documentation**: User guides and technical documentation
6. **Testing**: Unit tests and integration tests

## Development Setup

### Prerequisites
- Node.js (v18 or later)
- npm package manager
- Git

### Setup Instructions
```bash
# Fork and clone the repository
git clone https://github.com/YOUR_USERNAME/primary-care-ai-assistant.git
cd primary-care-ai-assistant

# Install dependencies
npm install

# Set up API keys (see DEVELOPMENT_GUIDE.md)
./set-groq-key.sh

# Start development environment
./start-dev.sh
```

### Development Workflow
1. Create a feature branch: `git checkout -b feature/your-feature-name`
2. Make your changes
3. Test your changes
4. Commit your changes: `git commit -m "Description of changes"`
5. Push to your fork: `git push origin feature/your-feature-name`
6. Create a pull request

## Coding Standards

### TypeScript/JavaScript
- Follow the existing code style
- Use TypeScript for all new code
- Write clear, self-documenting code
- Include JSDoc comments for functions and classes

### React Components
- Use functional components with hooks
- Follow the existing component structure
- Use TypeScript interfaces for props
- Implement proper error handling

### Backend (Cloudflare Functions)
- Follow the existing API structure
- Implement proper error handling
- Use TypeScript for type safety
- Include comprehensive logging

### Testing
- Write unit tests for new functionality
- Ensure existing tests pass
- Include integration tests for API endpoints
- Test edge cases and error conditions

## Pull Request Process

### Before Submitting
1. Ensure your code follows the coding standards
2. Run all tests and ensure they pass
3. Update documentation if needed
4. Squash commits into logical units
5. Write a clear, descriptive commit message

### Pull Request Requirements
1. **Description**: Clearly describe the changes and motivation
2. **Tests**: Include tests for new functionality
3. **Documentation**: Update documentation as needed
4. **Review**: Request review from maintainers
5. **CI**: Ensure all CI checks pass

### Review Process
1. Maintainers will review your pull request
2. Feedback will be provided within 48 hours
3. Address feedback and make requested changes
4. Once approved, your PR will be merged

## Reporting Issues

### Bug Reports
When reporting a bug, please include:
1. **Description**: Clear description of the issue
2. **Steps to Reproduce**: Detailed steps to reproduce the bug
3. **Expected Behavior**: What you expected to happen
4. **Actual Behavior**: What actually happened
5. **Environment**: Browser, OS, and version information
6. **Screenshots**: If applicable, add screenshots to help explain the issue

### Feature Requests
When requesting a feature, please include:
1. **Description**: Clear description of the requested feature
2. **Use Case**: Explain the use case and value proposition
3. **Alternatives**: Describe any alternative solutions you've considered
4. **Additional Context**: Any additional information that might be helpful

## Community

### Communication Channels
- **GitHub Issues**: For bug reports and feature requests
- **Email**: support@primarycareai.com for general inquiries
- **Discussions**: GitHub Discussions for community conversations

### Recognition
Contributors will be recognized in:
- Release notes
- Contributor list
- Social media announcements (with permission)

## 🙏 Thank You

Thank you for contributing to the Primary Care AI Assistant! Your contributions help improve healthcare for patients and providers worldwide.

If you have any questions about contributing, please don't hesitate to reach out to the maintainers.