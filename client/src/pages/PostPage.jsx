import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { formatDistanceToNow } from 'date-fns';
import { FiArrowUp, FiArrowDown, FiMessageSquare, FiShare2, FiBookmark, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import CommentSection from '../components/comments/CommentSection';

export default function PostPage() {
  const { communityName, postId } = useParams();
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [userVote, setUserVote] = useState(0);

  useEffect(() => {
    api.get(`/posts/${postId}`)
      .then(({ data }) => {
        setPost(data.post);
        setScore(data.post.score || 0);
        setUserVote(data.post.userVote || 0);
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [postId, navigate]);

  const handleVote = async (value) => {
    if (!user) return navigate('/login');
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
    }
  };

  if (loading) return (
    <div className="card p-6 space-y-3 animate-pulse">
      <div className="skeleton h-6 w-3/4 rounded" />
      <div className="skeleton h-4 w-1/2 rounded" />
      <div className="skeleton h-32 w-full rounded" />
    </div>
  );

  if (!post) return null;

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-white mb-3">
        <FiArrowLeft size={16} /> Back
      </button>

      {/* Post */}
      <div className="card mb-4">
        <div className="flex">
          {/* Vote column */}
          <div className="w-10 flex-shrink-0 flex flex-col items-center gap-1 py-3 px-1 bg-gray-50 dark:bg-black/10 rounded-l-md">
            <button onClick={() => handleVote(1)} className={`vote-btn ${userVote === 1 ? 'text-reddit-orange' : 'text-gray-400 hover:text-reddit-orange'}`}>
              <FiArrowUp size={20} strokeWidth={userVote === 1 ? 3 : 2} />
            </button>
            <span className={`text-sm font-bold ${userVote === 1 ? 'text-reddit-orange' : userVote === -1 ? 'text-blue-500' : ''}`}>{score}</span>
            <button onClick={() => handleVote(-1)} className={`vote-btn ${userVote === -1 ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'}`}>
              <FiArrowDown size={20} strokeWidth={userVote === -1 ? 3 : 2} />
            </button>
          </div>

          <div className="flex-1 p-4 min-w-0">
            {/* Meta */}
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-reddit-dark-muted mb-2 flex-wrap">
              <Link to={`/r/${post.community?.name}`} className="font-bold text-gray-900 dark:text-white hover:underline">
                r/{post.community?.name}
              </Link>
              <span>•</span>
              <span>Posted by</span>
              <Link to={`/u/${post.author?.username}`} className="hover:underline">u/{post.author?.username}</Link>
              <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
            </div>

            <h1 className="text-xl font-semibold mb-3">{post.title}</h1>

            {post.content && (
              <p className="text-sm text-gray-700 dark:text-reddit-dark-text whitespace-pre-wrap mb-4">{post.content}</p>
            )}

            {post.imageUrl && (
              <img src={post.imageUrl} alt={post.title} className="max-h-[32rem] w-full object-contain rounded mb-4 bg-gray-50 dark:bg-black/20" />
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-reddit-dark-muted">
              <span className="flex items-center gap-1.5">
                <FiMessageSquare size={14} />
                {post.commentCount} Comments
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Link copied!');
                }}
                className="flex items-center gap-1.5 btn-ghost rounded-sm py-1"
              >
                <FiShare2 size={14} /> Share
              </button>
            </div>
          </div>
        </div>
      </div>

      <CommentSection postId={post.id} comments={post.comments} />
    </div>
  );
}
