import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { auth } from '@/app/api/auth/[...nextauth]/route';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, maxParticipants, scheduledStart, scheduledEnd, isPrivate } = await request.json();

    // Validate input
    if (!name) {
      return NextResponse.json(
        { error: 'Meeting name is required' },
        { status: 400 }
      );
    }

    // Generate a unique meeting ID
    const meetingId = Math.random().toString(36).substring(2, 15) + 
                     Math.random().toString(36).substring(2, 15);

    // Create meeting (set meeting_status to 'active' so host and others can join immediately)
    const result = await sql`
      WITH new_meeting AS (
        INSERT INTO meetings (
          meeting_id, name, description, host_id, 
          max_participants, scheduled_start, scheduled_end, is_private, meeting_status
        )
        VALUES (
          ${meetingId}, ${name}, ${description}, ${Number(session.user.id)},
          ${maxParticipants || 100}, ${scheduledStart}, ${scheduledEnd}, ${isPrivate ?? true}, ${'active'}
        )
        RETURNING meeting_id
      )
      INSERT INTO meeting_settings (meeting_id)
      SELECT meeting_id FROM new_meeting
      RETURNING meeting_id;
    `;

    // Add host as participant
    await sql`
      INSERT INTO meeting_participants (meeting_id, user_id, role)
      VALUES (${meetingId}, ${Number(session.user.id)}, 'host');
    `;

    return NextResponse.json({
      meetingId,
      message: 'Meeting created successfully'
    }, { status: 201 });

  } catch (error) {
    console.error('Create meeting error:', error);
    return NextResponse.json(
      { error: 'Failed to create meeting' },
      { status: 500 }
    );
  }
}