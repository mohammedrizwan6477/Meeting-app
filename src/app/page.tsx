'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleCreateMeeting = async () => {
    if (!session) {
      router.push('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/meeting/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: `Meeting ${new Date().toLocaleString()}`,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error);
      }

      router.push(`/api/meeting/${data.meetingId}`);
    } catch (error) {
      console.error('Failed to create meeting:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Image src="/globe.svg" alt="Logo" width={32} height={32} className="w-8 h-8" />
            <h1 className="text-xl font-bold text-gray-900">Meeting App</h1>
          </div>
          <nav>
            {session ? (
              <div className="flex items-center space-x-4">
                <Link
                  href="/profile"
                  className="text-gray-500 hover:text-gray-700 font-medium"
                >
                  Profile
                </Link>
                <button
                  onClick={async () => {
                    try {
                      // Ask next-auth to sign out but don't let it redirect us.
                      await signOut({ redirect: false });
                    } finally {
                      // Ensure we navigate to the homepage and refresh UI/state.
                      router.push('/');
                    }
                  }}
                  className="text-gray-500 hover:text-gray-700 font-medium"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-x-4">
                <Link
                  href="/login"
                  className="text-gray-500 hover:text-gray-700 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Video Meetings Made Simple
          </h2>
          <p className="mt-4 text-xl text-gray-500">
            Start or join a high-quality video meeting with just a click.
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleCreateMeeting}
              disabled={loading}
              className={`px-8 py-3 text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg md:px-10
                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              {loading ? 'Creating Meeting...' : 'Create New Meeting'}
            </button>
            <Link
              href="/components/join-meeting"
              className="px-8 py-3 text-base font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 md:py-4 md:text-lg md:px-10"
            >
              Join Meeting
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Image src="/window.svg" alt="Feature" width={24} height={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">HD Video Quality</h3>
            <p className="mt-2 text-gray-500">
              Crystal clear video and audio for seamless communication.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Image src="/file.svg" alt="Feature" width={24} height={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Screen Sharing</h3>
            <p className="mt-2 text-gray-500">
              Share your screen with participants for better collaboration.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Image src="/window.svg" alt="Feature" width={24} height={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Secure Meetings</h3>
            <p className="mt-2 text-gray-500">
              End-to-end encryption and protected meeting access.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
