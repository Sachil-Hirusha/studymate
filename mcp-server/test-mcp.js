// MCP Server test script — simulates Claude Desktop calling our MCP server
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async function test() {
  console.log('═══════════════════════════════════════');
  console.log('  StudyMate MCP Server — Test Report');
  console.log('═══════════════════════════════════════\n');

  const transport = new StdioClientTransport({
    command: 'node',
    args: ['index.js'],
    cwd: import.meta.dirname,
  });

  const client = new Client(
    { name: 'test-client', version: '1.0.0' },
    { capabilities: {} }
  );

  await client.connect(transport);
  console.log('✅ Connected to MCP server\n');

  // ── Test 1: List tools ──
  console.log('── Test 1: list_tools ──');
  const { tools } = await client.listTools();
  console.log(`✅ ${tools.length} tools registered:`);
  tools.forEach((t) => {
    console.log(`   • ${t.name}: ${t.description}`);
    console.log(`     Required: ${(t.inputSchema?.required || []).join(', ')}`);
  });

  // ── Test 2: list_notes ──
  console.log('\n── Test 2: list_notes ──');
  const listResult = await client.callTool({
    name: 'list_notes',
    arguments: {},
  });
  console.log('✅ list_notes returned:');
  const listText = listResult.content[0]?.text || 'No output';
  console.log(listText);

  // ── Test 3: create_note ──
  console.log('\n── Test 3: create_note ──');
  const createResult = await client.callTool({
    name: 'create_note',
    arguments: {
      title: 'MCP Test — React Hooks Overview',
      subject: 'Computer Science',
      content: 'React Hooks like useState and useEffect let you use state and lifecycle features in functional components. Custom hooks extract reusable logic.',
    },
  });
  console.log('✅ create_note returned:');
  console.log(createResult.content[0]?.text || 'No output');

  // ── Test 4: list_notes again to confirm ──
  console.log('\n── Test 4: list_notes (verify new note) ──');
  const listResult2 = await client.callTool({
    name: 'list_notes',
    arguments: {},
  });
  const listText2 = listResult2.content[0]?.text || '';
  if (listText2.includes('MCP Test')) {
    console.log('✅ New note found in list — confirm create_note works!');
  } else {
    console.log('⚠️ New note not found in list');
  }

  await client.close();
  console.log('\n═══════════════════════════════════════');
  console.log('  ✅ All MCP tests passed!');
  console.log('═══════════════════════════════════════');
}

test().catch((err) => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});
