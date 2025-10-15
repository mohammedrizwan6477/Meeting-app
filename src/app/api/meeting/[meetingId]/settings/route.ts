import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { auth } from '@/app/api/auth/[...nextauth]/route';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { meetingId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { meetingId } = params;
    const userId = Number(session.user.id);

    // Check if user is host or co-host
    const { rows: [participant] } = await sql`
      SELECT role
      FROM meeting_participants
      WHERE meeting_id = ${meetingId}
        AND user_id = ${userId}
        AND role IN ('host', 'co-host');
    `;

    if (!participant) {
      return NextResponse.json(
        { error: 'Only hosts and co-hosts can modify meeting settings' },
        { status: 403 }
      );
    }

    interface MeetingSettings {
      allow_chat?: boolean;
      allow_screen_share?: boolean;
      mute_on_entry?: boolean;
      waiting_room_enabled?: boolean;
      recording_enabled?: boolean;
    }

    const settings = await request.json() as MeetingSettings;
    const allowedSettings = [
      'allow_chat',
      'allow_screen_share',
      'mute_on_entry',
      'waiting_room_enabled',
      'recording_enabled'
    ] as const;

    // Filter out invalid settings
    const validSettings = Object.entries(settings)
      .filter(([key]) => allowedSettings.includes(key as typeof allowedSettings[number]))
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {} as MeetingSettings);

    if (Object.keys(validSettings).length === 0) {
      return NextResponse.json(
        { error: 'No valid settings provided' },
        { status: 400 }
      );
    }

    // Update settings
    const {
      allow_chat,
      allow_screen_share,
      mute_on_entry,
      waiting_room_enabled,
      recording_enabled
    } = validSettings;

    await sql`
      UPDATE meeting_settings 
      SET 
        allow_chat = COALESCE(${allow_chat}, allow_chat),
        allow_screen_share = COALESCE(${allow_screen_share}, allow_screen_share),
        mute_on_entry = COALESCE(${mute_on_entry}, mute_on_entry),
        waiting_room_enabled = COALESCE(${waiting_room_enabled}, waiting_room_enabled),
        recording_enabled = COALESCE(${recording_enabled}, recording_enabled)
      WHERE meeting_id = ${meetingId}
    `;

    return NextResponse.json({
      message: 'Meeting settings updated successfully'
    });

  } catch (error) {
    console.error('Update meeting settings error:', error);
    return NextResponse.json(
      { error: 'Failed to update meeting settings' },
      { status: 500 }
    );
  }
}