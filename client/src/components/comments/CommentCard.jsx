import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { formatDistanceToNow } from 'date-fns';
import { FiArrowUp, FiArrowDown, FiMessageSquare, FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function CommentCard({ comment, postId, depth = 0 }) {
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [score, setScore] = useState(comment.score || 0);
  const [userVote, setUserVote] = useState(comment.userVote || 0);
  const [replies, setReplies] = useState(comment.replies || []);
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [deleted, setDeleted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleVote = async (value) => {
    if (!user) return navigate('/login');
    const newValue = userVote === value ? 0 : value;
    const delta = newValue - userVote;
    setScore(s => s + delta);
    setUserVote(newValue);
    try {
      await api.post('/votes', { targetId: comment.id, targetType: 'comment', value: newValue });
    } catch {
      setScore(s => s - delta);
      setUserVote(userVote);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    try {
      const { data } = await api.post('/comments', { content: replyText, postId, parentId: comment.id });
      setReplies(prev => [...prev, data.comment]);
      setReplyText('');
      setShowReply(false);
      toast.success('Reply posted!');
    } catch {
      toast.error('Failed to post reply');
    }
  };

  const handleEdit = async () => {
    if (!editText.trim()) return;
    try {
      await api.put(`/comments/${comment.id}`, { content: editText });
      setEditing(false);
      toast.success('Comment updated');
    } catch {
      toast.error('Failed to update comment');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${comment.id}`);
      setDeleted(true);
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (deleted) {
    return <div className="text-sm text-gray-400 dark:text-reddit-dark-muted italic py-2">[deleted]</div>;
  }

  const isAuthor = user?.id === comment.authorId || user?.id === comment.author?.id;
  const maxDepth = 6;

  return (
    <div className={`flex gap-2 ${depth > 0 ? 'ml-4 border-l-2 border-gray-200 dark:border-reddit-dark-border pl-3' : ''}`}>
      <div className="flex-1 min-w-0">
        {/* Author info */}
        <div className="flex items-center gap-1.5 text-xs mb-1">
          <button onClick={() => setCollapsed(!collapsed)} className="text-gray-400 hover:text-gray-600 font-bold w-4">
            {collapsed ? '[+]' : '[-]'}
          </button>
          {comment.author?.avatarUrl ? (
            <img src={comment.author.avatarUrl} alt="" className="w-5 h-5 rounded-full" />
          ) : (
            <div className="w-5 h-5 rounded-full bg-reddit-orange flex items-center justify-center text-white text-xs">
              {comment.author?.username?.[0]?.toUpperCase()}
            </div>
          )}
          <Link to={`/u/${comment.author?.username}`} className="font-semibold hover:underline text-gray-900 dark:text-reddit-dark-text">
            u/{comment.author?.username}
          </Link>
          <span className="text-gray-400">•</span>
          <span className="text-gray-400">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
        </div>

        {!collapsed && (
          <>
            {/* Content */}
            {editing ? (
              <div className="mb-2">
                <textarea
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                  className="input text-sm resize-none h-24"
                />
                <div className="flex gap-2 mt-1">
                  <button onClick={handleEdit} className="btn-primary py-1 px-3 text-xs flex items-center gap-1">
                    <FiCheck size={12} /> Save
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-ghost py-1 px-3 text-xs flex items-center gap-1">
                    <FiX size={12} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-800 dark:text-reddit-dark-text mb-1 whitespace-pre-wrap">{editText}</p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-reddit-dark-muted">
              <button
                onClick={() => handleVote(1)}
                className={`vote-btn ${userVote === 1 ? 'text-reddit-orange' : ''}`}
              >
                <FiArrowUp size={14} />
              </button>
              <span className={`font-bold ${userVote === 1 ? 'text-reddit-orange' : userVote === -1 ? 'text-blue-500' : ''}`}>
                {score}
              </span>
              <button
                onClick={() => handleVote(-1)}
                className={`vote-btn mr-1 ${userVote === -1 ? 'text-blue-500' : ''}`}
              >
                <FiArrowDown size={14} />
              </button>

              {depth < maxDepth && (
                <button
                  onClick={() => { if (!user) return navigate('/login'); setShowReply(!showReply); }}
                  className="flex items-center gap-1 btn-ghost rounded-sm py-0.5 px-2"
                >
                  <FiMessageSquare size={12} /> Reply
                </button>
              )}
              {isAuthor && !editing && (
                <>
                  <button onClick={() => setEditing(true)} className="btn-ghost rounded-sm py-0.5 px-2 flex items-center gap-1">
                    <FiEdit2 size={12} /> Edit
                  </button>
                  <button onClick={handleDelete} className="btn-ghost rounded-sm py-0.5 px-2 flex items-center gap-1 text-red-400">
                    <FiTrash2 size={12} /> Delete
                  </button>
                </>
              )}
            </div>

            {/* Reply form */}
            {showReply && (
              <div className="mt-2 mb-2">
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="What are your thoughts?"
                  className="input text-sm resize-none h-20"
                />
                <div className="flex gap-2 mt-1">
                  <button onClick={handleReply} className="btn-primary py-1 px-3 text-xs">Reply</button>
                  <button onClick={() => setShowReply(false)} className="btn-ghost py-1 px-3 text-xs">Cancel</button>
                </div>
              </div>
            )}

            {/* Nested replies */}
            {replies.length > 0 && (
              <div className="mt-2 space-y-3">
                {replies.map(reply => (
                  <CommentCard key={reply.id} comment={reply} postId={postId} depth={depth + 1} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
