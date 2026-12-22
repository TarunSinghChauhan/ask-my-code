import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { createSearch } from '../lib/search.js';

const files = JSON.parse(readFileSync(new URL('../index.json', import.meta.url), 'utf8'));
const search = createSearch(files);
const reply = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
const annotations = { readOnlyHint: true };

function createServer() {
  const server = new McpServer({ name: 'ask-my-code', version: '1.0.0' });
  server.registerTool('search_code', {
    description: 'Search Tarun\'s public repositories. Returns code excerpts with GitHub links.',
    inputSchema: { query: z.string().min(2).max(200) },
    annotations,
  }, async ({ query }) => reply(search(query)));
  server.registerTool('list_files', {
    description: 'List every indexed file.',
    inputSchema: {},
    annotations,
  }, async () => reply(files.map((f) => `${f.repo}/${f.path}`)));
  return server;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.writeHead(405).end();
  const server = createServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => server.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}
