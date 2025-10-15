'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import PresentationControl from '@/app/components/presentation/PresentationControl';
import PresentationViewer from '@/app/components/presentation/PresentationViewer';
import { usePresentationState } from '@/app/hooks/usePresentationState';

interface MeetingRoomPageProps {
  params: {
    meetingId: string;

    // Redirect if not authenticated
    React.useEffect(() => {
      if (status === 'unauthenticated') {
        router.push('/login');
      }
    }, [status, router]);
    isPresenting,
    presenterId,
    presentationUrl,
    presentationType,
    startPresenting,
    stopPresenting,
  } = usePresentationState(meetingId);





  return (
    <div className="min-h-screen bg-gray-100">
      {/* Meeting Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-900">Meeting Room</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Meeting ID: {meetingId}
              </span>
              {session?.user?.name && (
                <span className="text-sm text-gray-500">
                  Joined as: {session.user.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow p-6">
          {/* Meeting Controls */}
          <div className="flex justify-center space-x-4 mb-6">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Toggle Camera
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Toggle Mic
            </button>
          </div>

          {/* Participants Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Example participant video containers */}
            {[1, 2, 3].map((index) => (
              <div
                key={index}
                className="aspect-video bg-gray-800 rounded-lg flex items-center justify-center"
              >
                <div className="text-white">Participant {index}</div>
              </div>

              if (status === 'loading') {
                return (
                  <div className="min-h-screen flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                );
              }
        onStopPresenting={stopPresenting}
        isPresenting={isPresenting && presenterId === session?.user?.id}
      />

      {/* Presentation Viewer */}
      <PresentationViewer
        meetingId={meetingId}
        presentationUrl={presentationUrl}
        presentationType={presentationType}
        presenterId={presenterId}
      />
    </div>
  );
}