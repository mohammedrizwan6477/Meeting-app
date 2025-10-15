import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface ActiveMeetingOverlayProps {
  activeMeetingId: string;
  activeMeetingName: string;
  onContinue: () => void;
  onCancel: () => void;
}

const ActiveMeetingOverlay: React.FC<ActiveMeetingOverlayProps> = ({
  activeMeetingId,
  activeMeetingName,
  onContinue,
  onCancel,
}) => {
  const { data: session } = useSession();
  const router = useRouter();

  if (!session?.user) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="relative bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-8 rounded-lg shadow-xl max-w-md w-full mx-4 border border-gray-700">
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-t-lg"></div>
        
        <h2 className="text-2xl font-semibold text-white mb-4">Active Meeting Detected</h2>
        
        <div className="space-y-4">
          <p className="text-gray-300">
            You are currently in another meeting:
          </p>
          <div className="bg-gray-800 rounded-lg p-4">
            <p className="text-white font-medium">{activeMeetingName}</p>
            <p className="text-gray-400 text-sm mt-1">Meeting ID: {activeMeetingId}</p>
          </div>
          
          <p className="text-gray-300">
            Do you want to leave the current meeting and join the new one?
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Stay in Current Meeting
            </button>
            <button
              onClick={onContinue}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg transition-colors"
            >
              Leave & Join New Meeting
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveMeetingOverlay;