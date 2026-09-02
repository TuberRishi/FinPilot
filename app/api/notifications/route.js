import { NextResponse } from 'next/server';
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from '../../../src/db/notificationRepository.js';

/**
 * GET /api/notifications
 * Returns recent notifications for the bell dropdown.
 * Query params: ?unreadOnly=true&limit=20
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const [notifications, unreadCount] = await Promise.all([
      getNotifications(limit, unreadOnly),
      getUnreadCount(),
    ]);

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/notifications
 * Mark notifications as read.
 * Body: { notificationId: string } or { markAll: true }
 */
export async function PATCH(request) {
  try {
    const body = await request.json();

    if (body.markAll) {
      await markAllAsRead();
      return NextResponse.json({ success: true, action: 'marked_all_read' });
    }

    if (body.notificationId) {
      await markAsRead(body.notificationId);
      return NextResponse.json({ success: true, action: 'marked_read', id: body.notificationId });
    }

    return NextResponse.json(
      { error: 'Provide notificationId or markAll: true' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { error: 'Failed to update notification' },
      { status: 500 }
    );
  }
}
