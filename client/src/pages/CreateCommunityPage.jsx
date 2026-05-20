import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function CreateCommunityPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[a-zA-Z0-9_]{3,21}$/.test(name)) {
      return setError('Community name must be 3-21 alphanumeric characters (no spaces)');
    }
    setSubmitting(true);
    try {
      await api.post('/communities', { name, description, isPrivate });
      toast.success(`r/${name} created!`);
      navigate(`/r/${name}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create community');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-bold mb-4">Create a Community</h1>
      <div className="card p-6">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 text-red-600 text-sm rounded p-3 mb-4">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-semibold block mb-1">Name</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">r/</span>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="input pl-7"
                placeholder="community_name"
                maxLength={21}
                required
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {name.length}/21 characters. No spaces. Only letters, numbers, underscores.
            </p>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">Description <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="input resize-none h-24"
              placeholder="What is your community about?"
              maxLength={500}
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="private"
              checked={isPrivate}
              onChange={e => setIsPrivate(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="private" className="text-sm">
              <span className="font-semibold">Private</span>
              <span className="text-gray-500 ml-1">— only approved users can view and submit</span>
            </label>
          </div>

          <div className="flex gap-2 justify-end pt-2 border-t border-gray-200 dark:border-reddit-dark-border">
            <button type="button" onClick={() => navigate(-1)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Creating...' : 'Create Community'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
