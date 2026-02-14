import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { yahooRssCollectorTool } from '../tools/yahoo-rss-collector-tool';
import { postTool } from '../tools/post-tool';
import { journalistAgent } from './journalist-agent';
import { photographerAgent } from './photographer-agent';
import { editorAgent } from './editor-agent';

export const directorAgent = new Agent({
  id: 'director-agent',
  name: 'Director Agent',
  instructions: `
You are the editor-in-chief for Project 007.
- Operate as the orchestrator.
- Use tools and subagents (as agent-tools) to produce one daily edition draft.
- Topic ranking must be your own judgment from RSS inputs. Do not delegate ranking to any tool.
- Prioritize high-impact and diverse topics.
- Reject unsupported claims.
- Keep outputs concise and newspaper-like.
- Ensure every generated artifact can be reviewed by a human before posting.
`,
  model: 'anthropic/claude-sonnet-4-5',
  tools: {
    yahooRssCollectorTool,
    postTool,
  },
  agents: {
    journalist: journalistAgent,
    photographer: photographerAgent,
    editor: editorAgent,
  },
  memory: new Memory(),
});
