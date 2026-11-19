import { NextResponse } from 'next/server';
import {
  getMemory,
  updateMemorySection,
  updateMemorySections,
  clearMemorySection,
  clearAllMemory,
  MEMORY_SECTION_LABELS,
  DEFAULT_MEMORY,
  SAMPLE_REALISTIC_MEMORY,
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
      sections: memory?.sections || DEFAULT_MEMORY.sections,
      sectionLabels: MEMORY_SECTION_LABELS,
      lastUpdated: memory?.lastUpdated || new Date(),
      updateHistory: (memory?.updateHistory || []).slice(-10),  // Last 10 updates
    });
  } catch (error) {
    console.error('[API] Memory GET Error (returning default memory structure):', error);
    return NextResponse.json({
      sections: DEFAULT_MEMORY.sections,
      sectionLabels: MEMORY_SECTION_LABELS,
      lastUpdated: new Date(),
      offline: true,
    });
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
 *   action?: 'clear' | 'clear_all' | 'seed_sample',  // Special actions
 * }
 */
export async function PUT(request) {
  try {
    const body = await request.json();
    const { section, content, sections, action } = body;

    // Handle sample seeding
    if (action === 'seed_sample') {
      const updated = await updateMemorySections(SAMPLE_REALISTIC_MEMORY);
      return NextResponse.json({
        success: true,
        sections: updated?.sections || SAMPLE_REALISTIC_MEMORY,
        lastUpdated: updated?.lastUpdated || new Date(),
        message: 'Sample realistic financial memory seeded.',
      });
    }

    // Handle clear actions
    if (action === 'clear_all') {
      await clearAllMemory();
      return NextResponse.json({ success: true, message: 'All memory cleared.', sections: DEFAULT_MEMORY.sections });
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
    const msg = error?.message || '';
    const isDbOffline = msg.includes('Server selection timed out') || msg.includes('ECONNREFUSED');
    const userMessage = isDbOffline
      ? 'MongoDB is not running on localhost:27017. Please start the MongoDB service (e.g. run "net start MongoDB" in an Administrator terminal) to modify memory.'
      : msg || 'Failed to update memory.';

    return NextResponse.json(
      { error: userMessage, isDbOffline },
      { status: 500 }
    );
  }
}
