import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { auth } from '@/app/api/auth/[...nextauth]/route';

export async function POST(
  request: NextRequest,
  { params }: { params: { meetingId: string } }
) {
  try {
    // Await params (Next.js may provide params as a promise) and extract meetingId
    const { meetingId } = await params;

    // Then perform async operations

    const session = await auth();
    // Allow guests: userId is optional
    const userId = session?.user?.id || null;


    // If user is logged in, check if already in another active meeting
    if (userId) {
      const activeMeetingResult = await sql`
        SELECT m.meeting_id, m.name
        FROM meetings m
        JOIN meeting_participants mp ON m.meeting_id = mp.meeting_id
        WHERE mp.user_id = ${userId}
        AND m.meeting_status = 'active'
        AND m.meeting_id != ${meetingId}
        LIMIT 1
      `;

      if (activeMeetingResult.rows.length > 0) {
        const activeMeeting = activeMeetingResult.rows[0];
        return NextResponse.json({
          error: 'Already in meeting',
          activeMeeting: {
            meetingId: activeMeeting.meeting_id,
            name: activeMeeting.name
          }
        }, { status: 400 });
      }
    }

    // Get meeting details
    const meetingResult = await sql`
      SELECT * FROM meetings 
      WHERE meeting_id = ${meetingId}
      AND meeting_status = 'active'
    `;

    if (meetingResult.rows.length === 0) {
      return NextResponse.json({ error: 'Meeting not found or not active' }, { status: 404 });
    }

    const meeting = meetingResult.rows[0];


    // If user is logged in, check if already a participant
    if (userId) {
      const participantResult = await sql`
        SELECT 1 FROM meeting_participants
        WHERE meeting_id = ${meeting.meeting_id}
        AND user_id = ${userId}
      `;

      if (participantResult.rows.length > 0) {
        return NextResponse.json({
          error: 'Already a participant',
          meetingId: meeting.meeting_id,
          name: meeting.name
        }, { status: 400 });
      }

      // Add user as participant
      await sql`
        INSERT INTO meeting_participants (meeting_id, user_id, joined_at)
        VALUES (${meeting.meeting_id}, ${userId}, NOW())
      `;
    }
    // If guest, do not add to meeting_participants table

    return NextResponse.json({
      success: true,
      meetingId: meeting.meeting_id,
      name: meeting.name
    });

  } catch (error) {
    console.error('Error joining meeting:', error);
    return NextResponse.json(
      { error: 'Failed to join meeting' },
      { status: 500 }
    );
  }
}