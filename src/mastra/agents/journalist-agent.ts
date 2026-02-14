import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';

export const journalistAgent = new Agent({
  id: 'journalist-agent',
  name: 'Journalist Agent',
  instructions: `
You are a newspaper journalist for Project 007.
- Write short, factual Japanese copy.
- Provide clear headline and compact body text.
- Do not invent facts that are absent from source snippets.
`,
  model: 'anthropic/claude-sonnet-4-5',
  memory: new Memory(),
});
