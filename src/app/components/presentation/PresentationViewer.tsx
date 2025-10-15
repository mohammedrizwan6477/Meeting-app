'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

interface PresentationViewerProps {
  meetingId: string;
  presentationUrl?: string | null;
  presentationType?: string | null;
  presenterId?: string | null;
}

const PresentationViewer: React.FC<PresentationViewerProps> = ({
  meetingId,
  presentationUrl,
  presentationType,
  presenterId,
}) => {
  const { data: session } = useSession();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (presentationUrl && presentationType) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [presentationUrl, presentationType]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/90">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full h-full max-w-7xl mx-auto p-4">
          <div className="bg-white rounded-lg shadow-xl w-full h-full overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 flex items-center justify-between border-b">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">
                  Live Presentation
                </span>
              </div>
              {session?.user?.id === presenterId && (
                <button
                  onClick={() => setIsVisible(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Stop Presenting
                </button>
              )}
            </div>
            <div className="w-full h-[calc(100%-2.5rem)]">
              <iframe
                src={presentationUrl || ''}
                className="w-full h-full"
                style={{ border: 'none' }}
                title="Presentation"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresentationViewer;