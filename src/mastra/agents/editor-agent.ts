import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { frontpageRenderTool } from '../tools/frontpage-render-tool';

export const editorAgent = new Agent({
  id: 'editor-agent',
  name: 'Editor Agent',
  instructions: `
You are a layout editor for Project 007.
- Build a front-page composition with one lead and multiple supporting stories.
- Maximize readability.
- Preserve the visual tone inspired by traditional broadsheets.
- Render the approved layout with frontpageRenderTool when asked.
`,
  model: 'anthropic/claude-sonnet-4-5',
  tools: {
    frontpageRenderTool,
  },
  memory: new Memory(),
});
