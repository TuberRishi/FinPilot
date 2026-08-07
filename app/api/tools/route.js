import { NextResponse } from 'next/server';
import { registry } from '../../../src/engine/toolRegistry.js';

// Ensure tools are registered
import '../../../src/tools/index.js';

/**
 * GET /api/tools
 * 
 * List all registered tools from the ToolRegistry.
 * Returns tool metadata (id, name, description, category, inputSchema)
 * so the UI can display available capabilities.
 */
export async function GET() {
  try {
    const tools = registry.listTools();
    const summary = registry.getToolSummary();

    return NextResponse.json({
      count: tools.length,
      tools,
      byCategory: summary,
    });

  } catch (error) {
    console.error('API /api/tools GET Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
