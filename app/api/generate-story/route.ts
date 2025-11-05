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

const storySchema = z.object({
  title: z.string(),
  description: z.string(),
});

const plannerSchema = z.object({
  stories: z.array(storySchema),
});

type Status = "processing" | "streaming" | "done" | "error";

export type PlannerAgentDataPart = {
  status: Status;
  data: DeepPartial<z.infer<typeof plannerSchema>> | undefined;
};

export type StoryOutlineDataPart = {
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
    "story-agent": StoryOutlineDataPart;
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

      const { partialObjectStream, object } = streamObject({
        model: openrouter.chat("google/gemini-2.5-flash-lite"),
        system:
          "You are a book writer your task is to create a list of stories for the book... they shouldn't be connected to each other.. those are separate stories",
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

      const bookPlan = await object;

      writer.write({
        id: plannerAgentId,
        type: "data-planner-agent",
        data: {
          status: "done",
          data: bookPlan,
        },
      });

      for (const story of bookPlan.stories) {
        await createStory(writer, story);
      }
    },
  });

  return createUIMessageStreamResponse({
    stream,
  });
};

const createStory = async (
  writer: UIMessageStreamWriter<MyUIMessage>,
  story: z.infer<typeof storySchema>
) => {
  const storyId = generateId();

  writer.write({
    id: storyId,
    type: "data-story-agent",
    data: {
      outlineStatus: "processing",
      contentStatus: "processing",
      title: story.title,
      description: story.description,
      outline: "",
      content: "",
    },
  });

  let fullOutline = "";

  // create story outline
  const { textStream: outlineStream } = streamText({
    model: openrouter.chat("google/gemini-2.5-flash-lite"),
    system: `
    You are a master storyteller and narrative architect. Create a comprehensive story outline based on the story title and description provided.

    RETURN IN MARKDOWN FORMAT
    
    STORY OUTLINE REQUIREMENTS:
    - Provide a structured three-act outline with clear plot progression
    - Include main character arcs and development beats
    - Specify key scenes and turning points
    - Detail the setting, atmosphere, and tone
    - Include foreshadowing elements and thematic throughlines
    - Suggest chapter breakdowns with brief descriptions
    - Identify the central conflict and stakes
    - Include subplot threads that enrich the main narrative
    
    FORMAT:
    Act I - Setup: [Opening hook, character introduction, inciting incident]
    Act II - Confrontation: [Rising action, complications, midpoint twist]
    Act III - Resolution: [Climax, falling action, denouement]
    
    Write in a clear, engaging style that balances creativity with practical structure for the story writer who will use this outline.`,
    prompt: `
    Story Title: ${story.title}
    Story Description: ${story.description}
    `,
  });

  for await (const text of outlineStream) {
    fullOutline += text;
    writer.write({
      id: storyId,
      type: "data-story-agent",
      data: {
        outlineStatus: "streaming",
        contentStatus: "processing",
        title: story.title,
        description: story.description,
        outline: fullOutline,
        content: "",
      },
    });
  }

  writer.write({
    id: storyId,
    type: "data-story-agent",
    data: {
      outlineStatus: "done",
      contentStatus: "processing",
      title: story.title,
      description: story.description,
      outline: fullOutline,
      content: "",
    },
  });

  writer.write({
    id: storyId,
    type: "data-story-agent",
    data: {
      outlineStatus: "done",
      contentStatus: "processing",
      title: story.title,
      description: story.description,
      outline: fullOutline,
      content: "",
    },
  });

  let fullContent = "";
  // create story content
  const { textStream: contentStream } = streamText({
    model: openrouter.chat("google/gemini-2.5-flash-lite"),
    system: `You are an award-winning fiction writer tasked with bringing a story outline to life. Write an engaging, immersive narrative that captivates readers from the first sentence.
    
    STORY WRITING REQUIREMENTS:
    - Begin with a compelling hook that immediately draws readers in
    - Develop rich, three-dimensional characters with authentic voices
    - Create vivid, sensory-rich descriptions that transport readers into the story world
    - Build tension and emotional investment through well-paced plotting
    - Use dialogue that feels natural and reveals character
    - Balance showing vs. telling to maintain reader engagement
    - Include meaningful character growth and satisfying character arcs
    - End chapters with hooks that compel continued reading
    
    RETURN IN MARKDOWN FORMAT
    
    TONE AND STYLE:
    - Match the genre conventions while bringing fresh perspective
    - Use varied sentence structure to control pacing and mood
    - Incorporate literary devices (metaphor, symbolism, foreshadowing) naturally
    - Maintain consistent point of view and narrative voice
    - Write at a level appropriate for the target audience
    
    Write the complete story based on the provided outline, ensuring each chapter flows naturally into the next while maintaining narrative momentum throughout.`,
    prompt: `
    Story Title: ${story.title}
    Story Description: ${story.description}
    Story Outline: ${fullOutline}
    
    `,
  });

  for await (const text of contentStream) {
    fullContent += text;
    writer.write({
      id: storyId,
      type: "data-story-agent",
      data: {
        outlineStatus: "done",
        contentStatus: "streaming",
        title: story.title,
        description: story.description,
        content: fullContent,
        outline: fullOutline,
      },
    });
  }

  writer.write({
    id: storyId,
    type: "data-story-agent",
    data: {
      outlineStatus: "done",
      contentStatus: "done",
      title: story.title,
      description: story.description,
      content: fullContent,
      outline: fullOutline,
    },
  });
};
