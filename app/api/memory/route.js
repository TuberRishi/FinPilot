import { NextResponse } from 'next/server';
import {
  getMemory,
  updateMemorySection,
  updateMemorySections,
  clearMemorySection,
  clearAllMemory,
  MEMORY_SECTION_LABELS,
} from '../../../src/db/memoryRepository.js';

/**
 * GET /api/memory
 * 
 * Retrieve the user's long-term memory summary.
 * Returns the full memory document with all sections and metadata.
 */
export async function GET() {
  try {
    const memory = await getMemory();

    return NextResponse.json({
      sections: memory.sections,
      sectionLabels: MEMORY_SECTION_LABELS,
      lastUpdated: memory.lastUpdated,
      updateHistory: (memory.updateHistory || []).slice(-10),  // Last 10 updates
    });
  } catch (error) {
    console.error('[API] Memory GET Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/memory
 * 
 * Update one or more memory sections.
 * 
 * Request Body:
 * {
 *   section?: string,     // Single section key to update
 *   content?: string,     // New content for that section
 *   sections?: object,    // OR: multiple sections { key: content, ... }
 *   action?: 'clear' | 'clear_all',  // Special actions
 * }
 */
export async function PUT(request) {
  try {
    const body = await request.json();
    const { section, content, sections, action } = body;

    // Handle clear actions
    if (action === 'clear_all') {
      await clearAllMemory();
      return NextResponse.json({ success: true, message: 'All memory cleared.' });
    }

    if (action === 'clear' && section) {
      await clearMemorySection(section);
      return NextResponse.json({ success: true, message: `Section "${section}" cleared.` });
    }

    // Update multiple sections at once
    if (sections && typeof sections === 'object') {
      const updated = await updateMemorySections(sections);
      return NextResponse.json({
        success: true,
        sections: updated?.sections,
        lastUpdated: updated?.lastUpdated,
      });
    }

    // Update a single section
    if (section && typeof content === 'string') {
      const updated = await updateMemorySection(section, content);
      return NextResponse.json({
        success: true,
        sections: updated?.sections,
        lastUpdated: updated?.lastUpdated,
      });
    }

    return NextResponse.json(
      { error: 'Invalid request. Provide either {section, content} or {sections} or {action}.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('[API] Memory PUT Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
