import { JitsiMeeting } from '@jitsi/react-sdk';

export default function MeetingPage({ isAuthorized, meetingId }) {
  if (!isAuthorized) return null;

  return (
    <div>
      <h1>Welcome to Meeting {meetingId}</h1>
      <JitsiMeeting
        roomName={meetingId}
        configOverwrite={{
          startWithAudioMuted: true,
          disableModeratorIndicator: true,
        }}
        userInfo={{
          displayName: 'Test User',
        }}
        onReadyToClose={() => console.log('Meeting closed')}
        getIFrameRef={(iframeRef) => {
          iframeRef.style.height = '500px';
        }}
      />
    </div>
  );
}