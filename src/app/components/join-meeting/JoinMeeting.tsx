'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useActiveMeetingCheck } from '@/app/hooks/useActiveMeetingCheck';
import ActiveMeetingOverlay from '@/app/components/active-meeting-overlay/ActiveMeetingOverlay';

interface JoinMeetingProps {
  meetingId: string;
  meetingName: string;
}

const JoinMeeting: React.FC<JoinMeetingProps> = ({ meetingId, meetingName }) => {
  const router = useRouter();
  // const { data: session } = useSession();
  const [isJoining, setIsJoining] = useState(false);
  const { isChecking, activeMeeting, checkActiveMeeting, clearActiveMeeting } = useActiveMeetingCheck();

  const handleJoinMeeting = async () => {
    try {
      setIsJoining(true);
      
      // Check for active meetings first
    const { data: session } = useSession();
      if (hasActiveMeeting) {
        // The overlay will be shown
        return;
      }

      await joinMeeting();
    } catch (error) {
      console.error('Error joining meeting:', error);
    } finally {
      setIsJoining(false);
    }
  };

  const joinMeeting = async () => {
    try {
      const response = await fetch(`/api/meeting/${meetingId}/join`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to join meeting');
      }

      // Navigate to the meeting room
      router.push(`/meeting/${meetingId}`);
    } catch (error) {
      console.error('Error joining meeting:', error);
    }
  };

  const handleContinueToNewMeeting = async () => {
    try {
      // Leave current meeting
      await fetch(`/api/meeting/${activeMeeting?.meetingId}/leave`, {
        method: 'POST',
      });

      clearActiveMeeting();
      await joinMeeting();
    } catch (error) {
      console.error('Error switching meetings:', error);
    }
  };

  const handleStayInCurrentMeeting = () => {
    clearActiveMeeting();
    router.push(`/meeting/${activeMeeting?.meetingId}`);
  };



  return (
    <>
      {activeMeeting && (
        <ActiveMeetingOverlay
          activeMeetingId={activeMeeting.meetingId}
          activeMeetingName={activeMeeting.meetingName}
          onContinue={handleContinueToNewMeeting}
          onCancel={handleStayInCurrentMeeting}
        />
      )}
      
      <button
        onClick={handleJoinMeeting}
        disabled={isJoining || isChecking}
        className="w-full px-4 py-2 text-white bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isJoining || isChecking ? 'Checking...' : 'Join Meeting'}
      </button>
    </>
  );
};

export default JoinMeeting;