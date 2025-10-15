'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface MeetingCheckProps {
  meetingId: string;
}

interface MeetingInfo {
  name: string;
  description: string;
  hostName: string;
  participantCount: number;
  maxParticipants: number;
  isPrivate: boolean;
  status: string;
  scheduledStart: string;
  scheduledEnd: string;
  isParticipant: boolean;
  canJoin: boolean;
}

export default function MeetingCheck({ meetingId }: MeetingCheckProps) {
  const router = useRouter();
  // const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meetingInfo, setMeetingInfo] = useState<MeetingInfo | null>(null);

  useEffect(() => {
    const checkMeeting = async () => {
      try {
        const response = await fetch(`/api/meeting/${meetingId}/check`);
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to check meeting');
        }

        const meetingInfo = await response.json();
        setMeetingInfo(meetingInfo);

        // If everything is okay and the meeting is valid, redirect to the meeting room
        if (meetingInfo.canJoin) {
          router.push(`/meeting/${meetingId}`);
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    checkMeeting();
  }, [meetingId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-gray-600">Checking meeting status...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-lg">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Unable to Join Meeting</h2>
            <p className="text-gray-600 mb-6">{error}</p>

            <button
              onClick={() => router.push('/')}
              className="mt-4 text-sm text-gray-600 hover:text-gray-900"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null; // Will redirect to meeting room if everything is okay
}