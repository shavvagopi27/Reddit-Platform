import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiCamera } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { updateUser } from '../features/auth/authSlice';

export default function EditProfilePage() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleAvatarUpload = async (file) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const { data } = await api.post('/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAvatarUrl(data.url);
      toast.success('Avatar uploaded!');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/me/profile', { bio, avatarUrl });
      dispatch(updateUser(data.user));
      toast.success('Profile updated!');
      navigate(`/u/${user.username}`);
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-bold mb-4">Edit Profile</h1>

      <div className="card p-6 space-y-6">
        {/* Avatar */}
        <div>
          <label className="text-sm font-semibold block mb-2">Profile Picture</label>
          <div className="flex items-center gap-4">
            <div className="relative group">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-reddit-orange flex items-center justify-center text-white text-3xl font-bold">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
              )}
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <FiCamera className="text-white" size={20} />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => e.target.files[0] && handleAvatarUpload(e.target.files[0])}
                  disabled={uploading}
                />
              </label>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-reddit-dark-muted">Click to change your avatar</p>
              {uploading && <p className="text-xs text-reddit-blue mt-1">Uploading...</p>}
            </div>
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="text-sm font-semibold block mb-1">Bio</label>
          <textarea
            value={bio}
            onChange={e => setBio(e.target.value)}
            maxLength={300}
            rows={4}
            className="input resize-none"
            placeholder="Tell us about yourself..."
          />
          <p className="text-xs text-gray-400 text-right mt-1">{bio.length}/300</p>
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={() => navigate(-1)} className="btn-ghost">Cancel</button>
          <button onClick={handleSave} disabled={saving || uploading} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
