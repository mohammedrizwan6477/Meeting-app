'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { FaExpand, FaCompress } from 'react-icons/fa';
import { MdPresentToAll, MdStopScreenShare } from 'react-icons/md';

interface PresentationControlProps {
  meetingId: string;
  onPresent: (url: string, type: string) => void;
  onStopPresenting: () => void;
  isPresenting: boolean;
}

const PresentationControl: React.FC<PresentationControlProps> = ({
  meetingId,
  onPresent,
  onStopPresenting,
  isPresenting,
}) => {
  const { data: session } = useSession();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handlePresentDashboard = async () => {
    const dashboardUrl = `/dashboard`;
    onPresent(dashboardUrl, 'dashboard');
  };

  const handleStopPresenting = () => {
    onStopPresenting();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-gray-900/90 rounded-full px-6 py-3 flex items-center space-x-4 shadow-xl border border-gray-700">
        <button
          onClick={isPresenting ? handleStopPresenting : handlePresentDashboard}
          className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-200 ${
            isPresenting
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isPresenting ? (
            <>
              <MdStopScreenShare className="w-5 h-5" />
              <span>Stop Presenting</span>
            </>
          ) : (
            <>
              <MdPresentToAll className="w-5 h-5" />
              <span>Present Dashboard</span>
            </>
          )}
        </button>

        <button
          onClick={toggleFullscreen}
          className="p-2 hover:bg-gray-700 rounded-full transition-colors duration-200"
        >
          {isFullscreen ? (
            <FaCompress className="w-5 h-5 text-gray-300" />
          ) : (
            <FaExpand className="w-5 h-5 text-gray-300" />
          )}
        </button>
      </div>

      {isPresenting && (
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-4 py-1 rounded-full text-sm font-medium">
          You are presenting
        </div>
      )}
    </div>
  );
};

export default PresentationControl;