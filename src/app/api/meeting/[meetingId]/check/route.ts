import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { auth } from '@/app/api/auth/[...nextauth]/route';

export async function GET(
  request: NextRequest,
  { params }: { params: { meetingId: string } }
) {
  try {
    // Await params (Next.js may provide params as a promise) and extract meetingId
    const { meetingId } = await params;

    // Then perform async operations
    const session = await auth();

    // Check if meeting exists
    const meetingResult = await sql`
      SELECT 
        m.*,
        u.name as host_name,
        u.email as host_email,
        COUNT(mp.id) as participant_count
      FROM meetings m
      LEFT JOIN users u ON m.host_id = u.id
      LEFT JOIN meeting_participants mp ON m.meeting_id = mp.meeting_id
      WHERE m.meeting_id = ${meetingId}
      GROUP BY m.meeting_id, m.name, m.host_id, m.meeting_status, m.created_at, u.name, u.email
    `;

    if (meetingResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Meeting not found' },
        { status: 404 }
      );
    }

    const meeting = meetingResult.rows[0];

    // If meeting is not active, return error
    if (meeting.meeting_status !== 'active') {
      return NextResponse.json(
        { error: 'Meeting is not active' },
        { status: 400 }
      );
    }

    // Check if user is already a participant (if logged in)
    let isParticipant = false;
    if (session?.user?.id) {
      const participantResult = await sql`
        SELECT 1 FROM meeting_participants
        WHERE meeting_id = ${meeting.meeting_id}
        AND user_id = ${session.user.id}
      `;
      isParticipant = participantResult.rows.length > 0;
    }

    // Always return meeting info, allow guests
    return NextResponse.json({
      ...meeting,
      is_participant: isParticipant
    });
  } catch (error) {
    console.error('Error checking meeting:', error);
    return NextResponse.json(
      { error: 'Failed to check meeting' },
      { status: 500 }
    );
  }
}