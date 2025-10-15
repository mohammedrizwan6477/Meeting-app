'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Avatar from '@/app/components/avatar/Avatar';

interface UserProfile {
  name: string;
  email: string;
}

export default function ProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const [profile, setProfile] = useState<UserProfile>({ name: '', email: '' });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!session?.user) {
      router.push('/login');
      return;
    }

    setProfile({ name: session.user.name || '', email: session.user.email || '' });
    setImagePreview(session.user.image ?? null);
  }, [session, router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) {
      const reader = new FileReader();
      reader.onload = () => setImagePreview(String(reader.result));
      reader.readAsDataURL(f);
    } else {
      setImagePreview(null);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      // If file is present, convert to base64 and send with payload (server must support it)
      let avatarBase64: string | undefined;
      if (file) {
        avatarBase64 = await new Promise<string | undefined>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => resolve(undefined);
          reader.readAsDataURL(file);
        });
      }

      const payload: any = { name: profile.name };
      if (avatarBase64) payload.avatar = avatarBase64;

      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Failed to update profile');

      // Update client session so UI reflects new name/avatar immediately
      await updateSession({ user: { name: profile.name, image: imagePreview } } as any);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters long' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/user/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to change password');

      setMessage({ type: 'success', text: 'Password changed successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to change password' });
    } finally {
      setLoading(false);
    }
  };

  if (!session) return null;

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-6">Profile</h1>

      {message.text && (
        <div className={`p-4 mb-6 rounded ${message.type === 'error' ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'}`} role="alert">
          <p>{message.text}</p>
        </div>
      )}

      <div className="bg-white shadow rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex flex-col items-center md:items-start md:col-span-1">
          <Avatar src={imagePreview ?? session.user?.image ?? null} name={profile.name} size={112} />
          <h2 className="mt-4 text-xl font-semibold">{profile.name || 'User'}</h2>
          <p className="text-sm text-gray-500">{profile.email}</p>

          <div className="mt-6 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">Profile Photo</label>
            <div className="flex items-center space-x-3">
              <label className="inline-flex items-center px-3 py-2 bg-indigo-600 text-white rounded-md cursor-pointer hover:bg-indigo-700">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                Choose Photo
              </label>
              <button onClick={() => { setImagePreview(null); setFile(null); }} className="px-3 py-2 border rounded-md text-sm">Remove</button>
            </div>
            <p className="mt-2 text-xs text-gray-400">PNG, JPG up to 5MB. Uploaded image will be used as your avatar.</p>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
            <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full name</label>
                <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input value={profile.email} readOnly className="mt-1 block w-full bg-gray-50 border border-gray-200 rounded-md px-3 py-2" />
                <p className="mt-1 text-sm text-gray-500">Email cannot be changed</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Short bio</label>
                <textarea value={''} readOnly placeholder="Add a short bio (coming soon)" className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2 h-24 bg-gray-50" />
              </div>

              <div className="md:col-span-2 flex items-center justify-end space-x-3 mt-2">
                <button type="button" onClick={() => { setProfile({ name: session.user?.name || '', email: session.user?.email || '' }); setImagePreview(session.user?.image ?? null); setFile(null); }} className="px-4 py-2 border rounded-md">Cancel</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-md">{loading ? 'Saving...' : 'Save changes'}</button>
              </div>
            </form>
          </div>

          <div className="bg-gray-50 p-4 rounded-md">
            <h3 className="text-lg font-semibold mb-3">Security</h3>
            <form onSubmit={handlePasswordChange} className="grid grid-cols-1 gap-3 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700">Current password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">New password</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Confirm new password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2" />
              </div>
              <div className="flex justify-end mt-2">
                <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-md">{loading ? 'Updating...' : 'Change password'}</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-gray-500">Tip: Upload a profile photo to personalize your account. Server-side persistence for avatars can be added on request.</p>
    </div>
  );
}