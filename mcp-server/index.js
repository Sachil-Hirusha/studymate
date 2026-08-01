import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

const server = new Server(
  {
    name: 'studymate-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'list_notes',
        description: 'List all study notes from StudyMate',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'create_note',
        description: 'Create a new study note in StudyMate',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'The title of the note',
            },
            subject: {
              type: 'string',
              description: 'The subject of the note (e.g., Computer Science)',
            },
            content: {
              type: 'string',
              description: 'The content/body of the note',
            },
          },
          required: ['title', 'subject', 'content'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === 'list_notes') {
      const response = await fetch(`${API_BASE_URL}/api/notes`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const notes = await response.json();

      if (notes.length === 0) {
        return {
          content: [{ type: 'text', text: 'No notes found. Create your first note with the create_note tool!' }],
        };
      }

      const text = notes
        .map(
          (n, i) =>
            `${i + 1}. 📝 **${n.title}** (${n.subject})\n   Created: ${new Date(n.createdAt).toLocaleString()}\n   ${n.summary?.bullets?.length ? '✨ Has AI summary' : 'No summary yet'}`
        )
        .join('\n\n');

      return {
        content: [{ type: 'text', text: `📚 **Your StudyMate Notes**\n\n${text}` }],
      };
    }

    if (name === 'create_note') {
      const { title, subject, content } = args;

      if (!title || !subject || !content) {
        throw new Error('title, subject, and content are all required');
      }

      const response = await fetch(`${API_BASE_URL}/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, subject, content }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || `HTTP ${response.status}`);
      }

      const note = await response.json();
      return {
        content: [
          {
            type: 'text',
            text: `✅ Note created successfully!\n\n📝 **${note.title}**\n📚 Subject: ${note.subject}\n🆔 ID: ${note._id}`,
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error) {
    return {
      content: [{ type: 'text', text: `❌ Error: ${error.message}` }],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('StudyMate MCP server running on stdio');
}

main().catch(console.error);
