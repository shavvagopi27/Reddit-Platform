import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiImage, FiAlignLeft, FiLink } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';

const TABS = [
  { key: 'TEXT', label: 'Post', icon: FiAlignLeft },
  { key: 'IMAGE', label: 'Image', icon: FiImage },
  { key: 'LINK', label: 'Link', icon: FiLink },
];

export default function CreatePostPage() {
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [communities, setCommunities] = useState([]);
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [type, setType] = useState('TEXT');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get('/communities?limit=100').then(({ data }) => {
      setCommunities(data.communities);
      const preselected = searchParams.get('community');
      if (preselected) setSelectedCommunity(preselected);
    });
  }, [searchParams]);

  const handleImageUpload = async (file) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const { data } = await api.post('/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImageUrl(data.url);
      toast.success('Image uploaded!');
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCommunity) return toast.error('Please select a community');
    if (!title.trim()) return toast.error('Title is required');
    setSubmitting(true);

    try {
      const { data } = await api.post('/posts', {
        title: title.trim(),
        content: content.trim() || undefined,
        imageUrl: imageUrl || undefined,
        type,
        communityId: selectedCommunity,
      });

      toast.success('Post created!');
      const community = communities.find(c => c.id === selectedCommunity);
      navigate(`/r/${community?.name}/post/${data.post.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-lg font-semibold mb-4">Create a Post</h1>

      {/* Community selector */}
      <div className="card p-4 mb-4">
        <label className="text-xs font-bold uppercase text-gray-500 dark:text-reddit-dark-muted">Community</label>
        <select
          value={selectedCommunity}
          onChange={e => setSelectedCommunity(e.target.value)}
          className="input mt-1"
        >
          <option value="">Choose a community</option>
          {communities.map(c => (
            <option key={c.id} value={c.id}>r/{c.name}</option>
          ))}
        </select>
      </div>

      <div className="card">
        {/* Type tabs */}
        <div className="flex border-b border-gray-200 dark:border-reddit-dark-border">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setType(key)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold border-b-2 transition-colors ${
                type === key
                  ? 'border-reddit-blue text-reddit-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-reddit-dark-text'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={300}
            className="input text-base font-medium"
            required
          />
          <div className="text-xs text-right text-gray-400">{title.length}/300</div>

          {type === 'TEXT' && (
            <textarea
              placeholder="Text (optional)"
              value={content}
              onChange={e => setContent(e.target.value)}
              className="input resize-none h-40"
            />
          )}

          {type === 'IMAGE' && (
            <div>
              {imageUrl ? (
                <div className="relative">
                  <img src={imageUrl} alt="Upload preview" className="max-h-80 w-full object-contain rounded" />
                  <button type="button" onClick={() => setImageUrl('')} className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs">✕</button>
                </div>
              ) : (
                <label className="block border-2 border-dashed border-gray-300 dark:border-reddit-dark-border rounded-md p-12 text-center cursor-pointer hover:border-reddit-blue transition-colors">
                  <FiImage size={32} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">{uploading ? 'Uploading...' : 'Click to upload an image'}</p>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={e => e.target.files[0] && handleImageUpload(e.target.files[0])}
                  />
                </label>
              )}
            </div>
          )}

          {type === 'LINK' && (
            <input
              type="url"
              placeholder="URL"
              value={content}
              onChange={e => setContent(e.target.value)}
              className="input"
            />
          )}

          <div className="flex gap-2 justify-end pt-2 border-t border-gray-200 dark:border-reddit-dark-border">
            <button type="button" onClick={() => navigate(-1)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting || uploading || !title.trim()} className="btn-primary">
              {submitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
