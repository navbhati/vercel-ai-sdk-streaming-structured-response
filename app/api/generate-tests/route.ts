import { openrouter } from "@/openrouter";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  DeepPartial,
  generateId,
  streamObject,
  streamText,
  UIMessage,
  UIMessageStreamWriter,
} from "ai";
import z from "zod";

const testScenarioSchema = z.object({
  title: z.string(),
  description: z.string(),
});

const plannerSchema = z.object({
  scenarios: z.array(testScenarioSchema),
});

type Status = "processing" | "streaming" | "done" | "error";

export type PlannerAgentDataPart = {
  status: Status;
  data: DeepPartial<z.infer<typeof plannerSchema>> | undefined;
};

export type TestCaseDataPart = {
  outlineStatus: Status;
  contentStatus: Status;
  title: string;
  description: string;
  outline: string;
  content: string;
};

export type MyUIMessage = UIMessage<
  unknown,
  {
    "planner-agent": PlannerAgentDataPart;
    "test-agent": TestCaseDataPart;
  }
>;

export const POST = async (req: Request) => {
  const { messages }: { messages: MyUIMessage[] } = await req.json();

  const stream = createUIMessageStream<MyUIMessage>({
    execute: async ({ writer }) => {
      const plannerAgentId = generateId();
      writer.write({
        id: plannerAgentId,
        type: "data-planner-agent",
        data: {
          status: "processing",
          data: undefined,
        },
      });

      try {
        const { partialObjectStream, object } = streamObject({
          model: openrouter.chat("google/gemini-2.5-flash-lite"),
          system: `You are an expert QA engineer and test architect. Your task is to analyze the provided feature or application description and create a comprehensive list of test scenarios for end-to-end functional testing.

          CRITICAL: You MUST return a valid JSON object with the exact structure:
          {
            "scenarios": [
              {
                "title": "Scenario Name",
                "description": "Detailed description of what this scenario tests"
              }
            ]
          }

          REQUIREMENTS:
          - Break down the feature into 3-5 distinct test scenarios
          - Each scenario should focus on a specific user journey or functionality
          - Consider positive, negative, and edge case scenarios
          - Include scenarios for different user roles if applicable
          - Think about integration points and data flows
          - Consider error handling and validation scenarios
          
          Each test scenario should be independent and cover a specific aspect of the functionality.
          
          EXAMPLE OUTPUT:
          {
            "scenarios": [
              {
                "title": "User Registration with Email Verification",
                "description": "Test the complete user registration flow including email verification process, form validation, and account activation"
              },
              {
                "title": "Google OAuth Sign-in Flow",
                "description": "Test Google authentication integration, user consent, and account linking with existing users"
              },
              {
                "title": "Registration Form Validation",
                "description": "Test form validation for invalid inputs, duplicate emails, weak passwords, and required field validation"
              }
            ]
          }`,
          messages: convertToModelMessages(messages),
          schema: plannerSchema,
        });

        for await (const partialObject of partialObjectStream) {
          writer.write({
            id: plannerAgentId,
            type: "data-planner-agent",
            data: {
              status: "streaming",
              data: partialObject,
            },
          });
        }

        const testPlan = await object;
        console.log("Generated test plan:", JSON.stringify(testPlan, null, 2));

        writer.write({
          id: plannerAgentId,
          type: "data-planner-agent",
          data: {
            status: "done",
            data: testPlan,
          },
        });

        // Only proceed if we have scenarios
        if (testPlan && testPlan.scenarios && testPlan.scenarios.length > 0) {
          for (const scenario of testPlan.scenarios) {
            await createTestCase(writer, scenario);
          }
        } else {
          console.error("No scenarios generated:", testPlan);
        }
      } catch (error) {
        console.error("Error in planner:", error);
        writer.write({
          id: plannerAgentId,
          type: "data-planner-agent",
          data: {
            status: "error",
            data: undefined,
          },
        });
      }
    },
  });

  return createUIMessageStreamResponse({
    stream,
  });
};

const createTestCase = async (
  writer: UIMessageStreamWriter<MyUIMessage>,
  scenario: z.infer<typeof testScenarioSchema>
) => {
  const testId = generateId();

  writer.write({
    id: testId,
    type: "data-test-agent",
    data: {
      outlineStatus: "processing",
      contentStatus: "processing",
      title: scenario.title,
      description: scenario.description,
      outline: "",
      content: "",
    },
  });

  let fullOutline = "";

  // create test case outline
  const { textStream: outlineStream } = streamText({
    model: openrouter.chat("google/gemini-2.5-flash-lite"),
    system: `You are a senior QA engineer creating detailed test case outlines. Create a comprehensive test case breakdown for the given scenario.

    RETURN IN MARKDOWN FORMAT
    
    TEST CASE OUTLINE REQUIREMENTS:
    - List all individual test cases within this scenario
    - For each test case, provide:
      * Test case name/title
      * Test objective
      * Preconditions
      * Test data requirements
      * High-level test steps
      * Expected results
      * Priority (High/Medium/Low)
      * Test type (Positive/Negative/Edge case)
    
    FORMAT:
    ## Test Case 1: [Name]
    **Objective:** [What this test validates]
    **Priority:** [High/Medium/Low]
    **Type:** [Positive/Negative/Edge case]
    **Preconditions:** [Setup requirements]
    **Test Data:** [Required data]
    **Steps:** [High-level steps]
    **Expected Result:** [What should happen]
    
    Focus on creating thorough, well-structured test cases that cover all aspects of the scenario.`,
    prompt: `
    Test Scenario: ${scenario.title}
    Scenario Description: ${scenario.description}
    `,
  });

  for await (const text of outlineStream) {
    fullOutline += text;
    writer.write({
      id: testId,
      type: "data-test-agent",
      data: {
        outlineStatus: "streaming",
        contentStatus: "processing",
        title: scenario.title,
        description: scenario.description,
        outline: fullOutline,
        content: "",
      },
    });
  }

  writer.write({
    id: testId,
    type: "data-test-agent",
    data: {
      outlineStatus: "done",
      contentStatus: "processing",
      title: scenario.title,
      description: scenario.description,
      outline: fullOutline,
      content: "",
    },
  });

  let fullContent = "";
  // create detailed test cases with automation code
  const { textStream: contentStream } = streamText({
    model: openrouter.chat("google/gemini-2.5-flash-lite"),
    system: `You are an expert test automation engineer specializing in Playwright with TypeScript. Create detailed test cases with step-by-step instructions and complete automation code.

    RETURN IN MARKDOWN FORMAT
    
    DETAILED TEST CASE REQUIREMENTS:
    For each test case from the outline, provide:
    
    1. **Detailed Step-by-Step Instructions:**
       - Step number, action description, and expected result in table format
       - Include specific UI elements, data inputs, and validation points
       - Mark steps as "Automatable" or "Manual" 
    
    2. **Complete Playwright + TypeScript Automation Code:**
       - Full test implementation using Playwright best practices
       - Proper page object patterns where applicable
       - Assertions and validations
       - Error handling and wait strategies
       - Comments explaining complex logic
    
    FORMAT FOR EACH TEST CASE:
    ## Test Case: [Name]
    
    ### Test Steps
    | Step | Action | Expected Result | Automatable |
    |------|--------|----------------|-------------|
    | 1    | [Action description] | [Expected outcome] | Yes/No |
    | 2    | [Action description] | [Expected outcome] | Yes/No |
    
    ### Playwright Automation Code
    \`\`\`typescript
    import { test, expect } from '@playwright/test';
    
    test('[Test case name]', async ({ page }) => {
      // Test implementation
    });
    \`\`\`
    
    TECHNICAL REQUIREMENTS:
    - Use modern Playwright syntax and best practices
    - Include proper error handling and timeouts
    - Use data-testid selectors where possible
    - Add meaningful assertions
    - Handle async operations properly
    - Include setup and teardown as needed`,
    prompt: `
    Test Scenario: ${scenario.title}
    Scenario Description: ${scenario.description}
    Test Case Outline: ${fullOutline}
    `,
  });

  for await (const text of contentStream) {
    fullContent += text;
    writer.write({
      id: testId,
      type: "data-test-agent",
      data: {
        outlineStatus: "done",
        contentStatus: "streaming",
        title: scenario.title,
        description: scenario.description,
        content: fullContent,
        outline: fullOutline,
      },
    });
  }

  writer.write({
    id: testId,
    type: "data-test-agent",
    data: {
      outlineStatus: "done",
      contentStatus: "done",
      title: scenario.title,
      description: scenario.description,
      content: fullContent,
      outline: fullOutline,
    },
  });
};
