import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user's ID
    const userResult = await sql`
      SELECT id FROM users WHERE email = ${session.user.email}
    `;

    if (userResult.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userId = userResult.rows[0].id;

    // Check if user is in any active meeting
    const activeMeetingResult = await sql`
      SELECT m.meeting_id, m.name
      FROM meetings m
      JOIN meeting_participants mp ON m.meeting_id = mp.meeting_id
      WHERE mp.user_id = ${userId}
      AND m.meeting_status = 'active'
      LIMIT 1
    `;

    if (activeMeetingResult.rows.length === 0) {
      return NextResponse.json({ isInMeeting: false });
    }

    const activeMeeting = activeMeetingResult.rows[0];
    return NextResponse.json({
      isInMeeting: true,
      meetingId: activeMeeting.meeting_id,
      meetingName: activeMeeting.name
    });

  } catch (error) {
    console.error('Error checking active meeting:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}