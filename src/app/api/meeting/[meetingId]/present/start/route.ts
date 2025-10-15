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

    const { presentationUrl, presentationType } = await request.json();

    // Update meeting settings with presentation info
    await sql`
      UPDATE meeting_settings 
      SET 
        active_presenter_id = ${session.user.id},
        presentation_url = ${presentationUrl},
        presentation_type = ${presentationType},
        updated_at = CURRENT_TIMESTAMP
      WHERE meeting_id = ${meetingId}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error starting presentation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}