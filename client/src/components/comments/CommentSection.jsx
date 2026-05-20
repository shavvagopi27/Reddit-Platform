import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../services/api';
import CommentCard from './CommentCard';

export default function CommentSection({ postId, comments: initialComments }) {
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [comments, setComments] = useState(initialComments || []);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) return navigate('/login');
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/comments', { content: newComment, postId });
      setComments(prev => [data.comment, ...prev]);
      setNewComment('');
      toast.success('Comment posted!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Comment form */}
      <div className="card p-4 mb-4">
        {user ? (
          <>
            <p className="text-xs text-gray-500 dark:text-reddit-dark-muted mb-2">
              Comment as <span className="text-reddit-blue font-semibold">{user.username}</span>
            </p>
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="What are your thoughts?"
              className="input resize-none h-28 text-sm"
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={handleSubmit}
                disabled={submitting || !newComment.trim()}
                className="btn-primary"
              >
                {submitting ? 'Posting...' : 'Comment'}
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-reddit-dark-muted">
              Log in or sign up to leave a comment
            </p>
            <div className="flex gap-2">
              <button onClick={() => navigate('/login')} className="btn-secondary">Log In</button>
              <button onClick={() => navigate('/register')} className="btn-primary">Sign Up</button>
            </div>
          </div>
        )}
      </div>

      {/* Sort header */}
      <div className="card px-4 py-2 mb-2 flex items-center gap-2">
        <span className="text-xs font-bold text-gray-600 dark:text-reddit-dark-muted">Sort by:</span>
        <span className="text-xs font-bold text-reddit-blue">Best</span>
      </div>

      {/* Comments */}
      {comments.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-2xl mb-2">💬</p>
          <p className="text-gray-500 dark:text-reddit-dark-muted text-sm">No comments yet. Be the first!</p>
        </div>
      ) : (
        <div className="card p-4 space-y-4">
          {comments.map(comment => (
            <CommentCard key={comment.id} comment={comment} postId={postId} />
          ))}
        </div>
      )}
    </div>
  );
}
