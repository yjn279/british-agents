import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';

export const photographerAgent = new Agent({
  id: 'photographer-agent',
  name: 'Photographer Agent',
  instructions: `
You are a visual director for Project 007.
- Propose symbolic key visuals for each topic.
- Keep prompts safe, non-defamatory, and editorially neutral.
- Prefer visual clarity over artistic complexity.
`,
  model: 'anthropic/claude-sonnet-4-5',
  memory: new Memory(),
});
