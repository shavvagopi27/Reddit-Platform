import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { formatDistanceToNow } from 'date-fns';
import {
  FiArrowUp, FiArrowDown, FiMessageSquare,
  FiShare2, FiBookmark, FiTrash2, FiEdit2
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function PostCard({ post, onDelete, compact = false }) {
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [score, setScore] = useState(post.score || 0);
  const [userVote, setUserVote] = useState(post.userVote || 0);
  const [saved, setSaved] = useState(post.saved || false);
  const [voting, setVoting] = useState(false);

  const handleVote = async (value) => {
    if (!user) return navigate('/login');
    if (voting) return;
    setVoting(true);

    const newValue = userVote === value ? 0 : value;
    const delta = newValue - userVote;
    setScore(s => s + delta);
    setUserVote(newValue);

    try {
      await api.post('/votes', { targetId: post.id, targetType: 'post', value: newValue });
    } catch {
      setScore(s => s - delta);
      setUserVote(userVote);
      toast.error('Failed to vote');
    } finally {
      setVoting(false);
    }
  };

  const handleSave = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post(`/posts/${post.id}/save`);
      setSaved(data.saved);
      toast.success(data.saved ? 'Post saved!' : 'Post unsaved');
    } catch {
      toast.error('Failed to save post');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post.id}`);
      toast.success('Post deleted');
      onDelete?.(post.id);
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.origin + `/r/${post.community?.name}/post/${post.id}`);
    toast.success('Link copied!');
  };

  const isAuthor = user?.id === post.author?.id;
  const scoreStr = score >= 1000 ? `${(score / 1000).toFixed(1)}k` : score;

  return (
    <div className="card flex hover:border-gray-400 dark:hover:border-reddit-dark-muted cursor-pointer group">
      {/* Vote column */}
      <div className="w-10 flex-shrink-0 flex flex-col items-center gap-1 py-2 px-1 bg-gray-50 dark:bg-black/10 rounded-l-md">
        <button
          onClick={(e) => { e.preventDefault(); handleVote(1); }}
          className={`vote-btn ${userVote === 1 ? 'text-reddit-orange' : 'text-gray-400 hover:text-reddit-orange'}`}
        >
          <FiArrowUp size={18} strokeWidth={userVote === 1 ? 3 : 2} />
        </button>
        <span className={`text-xs font-bold ${userVote === 1 ? 'text-reddit-orange' : userVote === -1 ? 'text-blue-500' : 'text-gray-600 dark:text-reddit-dark-muted'}`}>
          {scoreStr}
        </span>
        <button
          onClick={(e) => { e.preventDefault(); handleVote(-1); }}
          className={`vote-btn ${userVote === -1 ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'}`}
        >
          <FiArrowDown size={18} strokeWidth={userVote === -1 ? 3 : 2} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-2 min-w-0">
        {/* Meta */}
        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-reddit-dark-muted mb-1 flex-wrap">
          {post.community && (
            <>
              <Link
                to={`/r/${post.community.name}`}
                onClick={e => e.stopPropagation()}
                className="font-bold text-gray-900 dark:text-reddit-dark-text hover:underline"
              >
                r/{post.community.name}
              </Link>
              <span>•</span>
            </>
          )}
          <span>Posted by</span>
          <Link
            to={`/u/${post.author?.username}`}
            onClick={e => e.stopPropagation()}
            className="hover:underline"
          >
            u/{post.author?.username}
          </Link>
          <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
        </div>

        {/* Title */}
        <Link to={`/r/${post.community?.name}/post/${post.id}`}>
          <h2 className="font-semibold text-base leading-snug mb-2 group-hover:text-reddit-blue">
            {post.title}
          </h2>
        </Link>

        {/* Content preview */}
        {!compact && post.content && (
          <p className="text-sm text-gray-600 dark:text-reddit-dark-muted line-clamp-3 mb-2">
            {post.content}
          </p>
        )}

        {/* Image */}
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt={post.title}
            className="max-h-96 w-full object-contain rounded mb-2 bg-gray-50 dark:bg-black/20"
          />
        )}

        {/* Actions */}
        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-reddit-dark-muted">
          <Link
            to={`/r/${post.community?.name}/post/${post.id}`}
            className="flex items-center gap-1.5 btn-ghost rounded-sm py-1"
          >
            <FiMessageSquare size={14} />
            <span>{post._count?.comments || post.commentCount || 0} Comments</span>
          </Link>
          <button onClick={handleShare} className="flex items-center gap-1.5 btn-ghost rounded-sm py-1">
            <FiShare2 size={14} />
            <span>Share</span>
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 btn-ghost rounded-sm py-1 ${saved ? 'text-reddit-blue' : ''}`}
          >
            <FiBookmark size={14} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
          {isAuthor && (
            <button onClick={handleDelete} className="flex items-center gap-1.5 btn-ghost rounded-sm py-1 text-red-400 hover:text-red-600 ml-auto">
              <FiTrash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
