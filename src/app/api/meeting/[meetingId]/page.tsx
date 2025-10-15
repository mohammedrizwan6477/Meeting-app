'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { JitsiMeeting } from '@jitsi/react-sdk';

interface MeetingSettings {
  allowChat: boolean;
  allowScreenShare: boolean;
  muteOnEntry: boolean;
  waitingRoomEnabled: boolean;
}

export default function MeetingPage() {
  const { meetingId } = useParams() as { meetingId: string };
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState<MeetingSettings | null>(null);
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    async function checkAccess() {
      try {
        const response = await fetch(`/api/meeting/${meetingId}/check`, {
          method: 'GET',
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Meeting not found');
          } else if (response.status === 403) {
            throw new Error('You are not authorized to join this meeting');
          } else {
            throw new Error('Failed to join meeting');
          }
        }

        const data = await response.json();
        setSettings(data.settings);
        setIsAuthorized(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to join meeting');
        setIsAuthorized(false);
      } finally {
        setLoading(false);
      }
    }

    checkAccess();
  }, [meetingId, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4 max-w-md">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded" role="alert">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
        <button
          onClick={() => router.push('/')}
          className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
        >
          Return Home
        </button>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="mb-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Meeting: {meetingId}</h1>
        <button
          onClick={() => router.push('/')}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
        >
          Leave Meeting
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <JitsiMeeting
          roomName={meetingId}
          configOverwrite={{
            startWithAudioMuted: settings?.muteOnEntry ?? true,
            startWithVideoMuted: true,
            enableClosePage: true,
            disableModeratorIndicator: true,
            enableWelcomePage: false,
            enableNoisyMicDetection: true,
            toolbarButtons: [
              'microphone',
              'camera',
              'closedcaptions',
              'desktop',
              'fullscreen',
              'fodeviceselection',
              'hangup',
              'profile',
              'recording',
              'livestreaming',
              'etherpad',
              'sharedvideo',
              'settings',
              'raisehand',
              'videoquality',
              'filmstrip',
              'feedback',
              'stats',
              'shortcuts',
              'tileview',
              'select-background',
              'download',
              'help',
              'mute-everyone',
              'mute-video-everyone',
            ],
            ...(settings?.allowChat === false && { toolbarButtons: [] }),
            ...(settings?.allowScreenShare === false && { desktopSharingEnabled: false }),
          }}
          interfaceConfigOverwrite={{
            MOBILE_APP_PROMO: false,
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
          }}
          userInfo={{
            displayName: session?.user?.name || 'Guest',
            email: session?.user?.email || '',
          }}
          onReadyToClose={() => {
            router.push('/');
          }}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = '600px';
            iframeRef.style.width = '100%';
          }}
        />
      </div>
    </div>
  );
}