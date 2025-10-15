import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { auth } from '@/app/api/auth/[...nextauth]/route';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = Number(session.user.id);

    // Get meetings where user is a participant
    const { rows: meetings } = await sql`
      SELECT 
        m.*,
        ms.*,
        mp.role as user_role,
        u.name as host_name,
        (SELECT COUNT(*) FROM meeting_participants WHERE meeting_id = m.meeting_id) as participant_count
      FROM meetings m
      JOIN meeting_settings ms ON m.meeting_id = ms.meeting_id
      JOIN meeting_participants mp ON m.meeting_id = mp.meeting_id
      JOIN users u ON m.host_id = u.id
      WHERE mp.user_id = ${userId}
      ORDER BY 
        CASE 
          WHEN m.meeting_status = 'active' THEN 1
          WHEN m.meeting_status = 'scheduled' THEN 2
          ELSE 3
        END,
        m.scheduled_start DESC NULLS LAST,
        m.created_at DESC;
    `;

    return NextResponse.json({ meetings });

  } catch (error) {
    console.error('List meetings error:', error);
    return NextResponse.json(
      { error: 'Failed to list meetings' },
      { status: 500 }
    );
  }
}