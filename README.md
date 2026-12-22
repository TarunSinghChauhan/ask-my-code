# Ask My Code
Chat with my public repositories. Answers cite exact lines on GitHub.

Visitor's own AI account (AI Connect) → MCP tools (`/api/mcp`) → BM25 search over an index built at deploy time. No API keys.

    npm install
    npm test
    npm run index
    npx vercel dev

Limits: keyword search only, so wording matters. Redeploy to pick up new commits. Edit `repos.json` to add repos.
