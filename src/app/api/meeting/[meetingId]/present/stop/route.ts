import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { auth } from '@/app/api/auth/[...nextauth]/route';

export async function POST(
  request: NextRequest,
  { params }: { params: { meetingId: string } }
) {
  try {
    // Await params before use (Next.js may provide params as a promise)
    const { meetingId } = await params;

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify that the user is the active presenter
    const settingsResult = await sql`
      SELECT active_presenter_id
      FROM meeting_settings
      WHERE meeting_id = ${meetingId}
    `;

    if (settingsResult.rows.length === 0) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
    }

    if (settingsResult.rows[0].active_presenter_id !== session.user.id) {
      return NextResponse.json({ error: 'Not the active presenter' }, { status: 403 });
    }

    // Clear presentation info
    await sql`
      UPDATE meeting_settings 
      SET 
        active_presenter_id = NULL,
        presentation_url = NULL,
        presentation_type = NULL,
        updated_at = CURRENT_TIMESTAMP
      WHERE meeting_id = ${meetingId}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error stopping presentation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}