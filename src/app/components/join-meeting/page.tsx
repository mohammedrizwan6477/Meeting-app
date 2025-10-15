'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

  const [meetingId, setMeetingId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      router.push('/login');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await fetch(`/api/meeting/${meetingId}/join`, {
        method: 'POST',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to join meeting');
      }
      router.push(`/api/meeting/${meetingId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join meeting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-6">Join a Meeting</h1>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
          <p>{error}</p>
        </div>
      )}
      <form onSubmit={handleJoin} className="space-y-4">
        <div>
          <label htmlFor="meetingId" className="block text-sm font-medium text-gray-700 mb-1">
            Meeting ID
          </label>
          <input
            id="meetingId"
            type="text"
            placeholder="Enter meeting ID"
            value={meetingId}
            onChange={(e) => setMeetingId(e.target.value)}
            className="border border-gray-300 rounded-md w-full p-2 focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          disabled={loading || !meetingId}
          className={`w-full bg-indigo-600 text-white p-2 rounded-md font-medium
            ${loading || !meetingId ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-700'}
          `}
        >
          {loading ? 'Joining...' : 'Join Meeting'}
        </button>
      </form>
      {!session && (
        <p className="mt-4 text-sm text-gray-600 text-center">
          You need to be logged in to join a meeting.{' '}
          <button
            onClick={() => router.push('/login')}
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Log in
          </button>
        </p>
      )}
    </div>
  );
