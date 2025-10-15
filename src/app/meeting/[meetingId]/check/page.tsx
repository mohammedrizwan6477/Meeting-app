import MeetingCheck from '@/app/components/meeting-check/MeetingCheck';

interface MeetingCheckPageProps {
  params: {
    meetingId: string;
  };
}

export default function MeetingCheckPage({ params }: MeetingCheckPageProps) {
  return <MeetingCheck meetingId={params.meetingId} />;
}