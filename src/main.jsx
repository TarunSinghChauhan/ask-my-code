import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider, AiChatInline } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';

import { Title } from './Title.jsx';
import './style.css';

document.documentElement.dataset.aicTheme = 'dark';
const client = new AiConnect();
const SYSTEM = 'You answer questions about Tarun Singh Chauhan\'s code. Call search_code once, at most twice, then answer briefly. Never search more than twice. '
  + 'Answer only from the results and end every bullet with a markdown link to its url, labelled with the file name. If the code does not show it, say so.';

createRoot(document.getElementById('root')).render(
  <AiConnectProvider client={client} locale="en">
    <main>
      <Title text="Ask My Code" />
      <p>Don’t trust my resume. Ask my repositories. Every answer links to the lines behind it.</p>
      <div className="chat">
      <AiChatInline system={SYSTEM} mcp="/api/mcp"
        suggestions={['How does CodeCave handle Hindi?', 'What did Tarun build in CodeCave?']} />
      </div>
    </main>
  </AiConnectProvider>,
);
