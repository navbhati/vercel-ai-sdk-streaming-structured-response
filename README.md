# TestWeaver - AI-Powered Test Case Generator

TestWeaver is an intelligent test case generator that transforms feature descriptions into comprehensive end-to-end test scenarios with detailed steps and Playwright TypeScript automation code.

## Features

- **AI-Powered Test Planning**: Automatically breaks down features into comprehensive test scenarios
- **Detailed Test Cases**: Generates step-by-step test instructions with expected results
- **Playwright Automation**: Creates complete TypeScript automation code for each test case
- **Real-time Streaming**: Watch as test cases are generated in real-time
- **Beautiful UI**: Modern, responsive interface with progress tracking
- **Multiple Test Types**: Covers positive, negative, and edge case scenarios

## What TestWeaver Generates

### Test Scenario Planning
- Breaks down features into independent test scenarios
- Considers different user journeys and edge cases
- Identifies integration points and error handling scenarios

### Detailed Test Cases
For each scenario, generates:
- **Test Steps Table**: Step number, action, expected result, and automation feasibility
- **Playwright Code**: Complete TypeScript automation implementation
- **Test Metadata**: Priority, type, preconditions, and test data requirements

### Example Output
```markdown
## Test Case: User Login with Valid Credentials

### Test Steps
| Step | Action | Expected Result | Automatable |
|------|--------|----------------|-------------|
| 1    | Navigate to login page | Login form is displayed | Yes |
| 2    | Enter valid username | Username field accepts input | Yes |
| 3    | Enter valid password | Password field accepts input (masked) | Yes |
| 4    | Click login button | User is redirected to dashboard | Yes |

### Playwright Automation Code
```typescript
import { test, expect } from '@playwright/test';

test('User login with valid credentials', async ({ page }) => {
  await page.goto('/login');
  await page.fill('[data-testid="username"]', 'testuser@example.com');
  await page.fill('[data-testid="password"]', 'validpassword');
  await page.click('[data-testid="login-button"]');
  await expect(page).toHaveURL('/dashboard');
});
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- OpenRouter API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd testweaver
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Add your OpenRouter API key to `.env.local`:
```
OPENROUTER_KEY=your_openrouter_api_key_here
```

4. Run the development server:
```bash
npm run dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Describe Your Feature**: Enter a description of the functionality you want to test
   - Example: "User registration flow with email verification"
   - Example: "E-commerce checkout process with payment integration"

2. **AI Analysis**: TestWeaver analyzes your requirements and creates test scenarios

3. **Test Case Generation**: For each scenario, detailed test cases are generated with:
   - Step-by-step instructions
   - Expected results
   - Automation feasibility assessment
   - Complete Playwright TypeScript code

4. **Export & Use**: Copy the generated test cases and automation code to your test suite

## Architecture

- **Frontend**: Next.js 15 with React 19, Tailwind CSS, Framer Motion
- **AI Integration**: AI SDK v5 with streaming support
- **LLM Provider**: OpenRouter (using Gemini 2.5 Flash Lite)
- **Test Framework**: Playwright with TypeScript
- **UI Components**: Custom components with real-time streaming updates

## Technology Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **AI SDK**: Vercel AI SDK v5
- **LLM Provider**: OpenRouter
- **Icons**: Lucide React
- **Markdown**: Marked

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [Vercel AI SDK](https://sdk.vercel.ai/)
- Powered by [OpenRouter](https://openrouter.ai/)
- UI components inspired by modern design patterns
- Test automation best practices from the Playwright community
