import { useState, useCallback } from 'react';

interface ActiveMeeting {
  meetingId: string;
  meetingName: string;
}

export const useActiveMeetingCheck = () => {
  const [isChecking, setIsChecking] = useState(false);
  const [activeMeeting, setActiveMeeting] = useState<ActiveMeeting | null>(null);

  const checkActiveMeeting = useCallback(async () => {
    try {
      setIsChecking(true);
      const response = await fetch('/api/meetings/active');
      const data = await response.json();

      if (data.isInMeeting) {
        setActiveMeeting({
          meetingId: data.meetingId,
          meetingName: data.meetingName,
        });
        return true;
      } else {
        setActiveMeeting(null);
        return false;
      }
    } catch (error) {
      console.error('Error checking active meeting:', error);
      return false;
    } finally {
      setIsChecking(false);
    }
  }, []);

  const clearActiveMeeting = useCallback(() => {
    setActiveMeeting(null);
  }, []);

  return {
    isChecking,
    activeMeeting,
    checkActiveMeeting,
    clearActiveMeeting,
  };
};