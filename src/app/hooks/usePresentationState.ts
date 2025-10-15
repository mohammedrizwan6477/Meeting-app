import { useState, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface PresentationState {
  isPresenting: boolean;
  presenterId: string | null;
  presentationUrl: string | null;
  presentationType: string | null;
}

export const usePresentationState = (meetingId: string) => {
  const { data: session } = useSession();
  const [presentationState, setPresentationState] = useState<PresentationState>({
    isPresenting: false,
    presenterId: null,
    presentationUrl: null,
    presentationType: null,
  });

  const startPresenting = useCallback(async (url: string, type: string) => {
    try {
      const response = await fetch(`/api/meeting/${meetingId}/present/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          presentationUrl: url,
          presentationType: type,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to start presentation');
      }

      setPresentationState({
        isPresenting: true,
        presenterId: session?.user?.id || null,
        presentationUrl: url,
        presentationType: type,
      });
    } catch (error) {
      console.error('Error starting presentation:', error);
    }
  }, [meetingId, session?.user?.id]);

  const stopPresenting = useCallback(async () => {
    try {
      const response = await fetch(`/api/meeting/${meetingId}/present/stop`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to stop presentation');
      }

      setPresentationState({
        isPresenting: false,
        presenterId: null,
        presentationUrl: null,
        presentationType: null,
      });
    } catch (error) {
      console.error('Error stopping presentation:', error);
    }
  }, [meetingId]);

  // Poll for presentation state changes
  useEffect(() => {
    const pollPresentationState = async () => {
      try {
        const response = await fetch(`/api/meeting/${meetingId}/settings`);
        const data = await response.json();

        if (data.active_presenter_id) {
          setPresentationState({
            isPresenting: true,
            presenterId: data.active_presenter_id,
            presentationUrl: data.presentation_url,
            presentationType: data.presentation_type,
          });
        } else if (presentationState.isPresenting) {
          setPresentationState({
            isPresenting: false,
            presenterId: null,
            presentationUrl: null,
            presentationType: null,
          });
        }
      } catch (error) {
        console.error('Error polling presentation state:', error);
      }
    };

    const intervalId = setInterval(pollPresentationState, 5000);
    pollPresentationState(); // Initial check

    return () => clearInterval(intervalId);
  }, [meetingId, presentationState.isPresenting]);

  return {
    ...presentationState,
    startPresenting,
    stopPresenting,
  };
};