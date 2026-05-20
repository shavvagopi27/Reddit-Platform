import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { FiArrowUp, FiMessageSquare, FiCheck } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const typeConfig = {
  POST_UPVOTE: { icon: FiArrowUp, color: 'text-reddit-orange', label: 'upvoted your post' },
  COMMENT_UPVOTE: { icon: FiArrowUp, color: 'text-reddit-orange', label: 'upvoted your comment' },
  COMMENT_REPLY: { icon: FiMessageSquare, color: 'text-reddit-blue', label: 'replied to your comment' },
  MENTION: { icon: FiMessageSquare, color: 'text-green-500', label: 'mentioned you' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications')
      .then(({ data }) => setNotifications(data.notifications))
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read', {});
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Notifications</h1>
        {unread > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1 btn-ghost text-sm">
            <FiCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {loading && (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex gap-3">
              <div className="skeleton w-8 h-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-3/4 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && notifications.length === 0 && (
        <div className="card p-12 text-center">
          <p className="text-4xl mb-4">🔔</p>
          <p className="font-semibold">No notifications yet</p>
          <p className="text-sm text-gray-400 mt-1">We'll let you know when something happens</p>
        </div>
      )}

      <div className="space-y-1">
        {notifications.map(n => {
          const config = typeConfig[n.type] || typeConfig.COMMENT_REPLY;
          const Icon = config.icon;
          return (
            <Link
              key={n.id}
              to={n.post ? `/r/${n.post?.communityName || ''}/post/${n.postId}` : '#'}
              className={`card p-4 flex gap-3 hover:border-gray-400 block ${!n.isRead ? 'border-reddit-blue bg-blue-50 dark:bg-blue-900/10' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full bg-gray-100 dark:bg-reddit-dark-border flex items-center justify-center flex-shrink-0 ${config.color}`}>
                <Icon size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-semibold">u/{n.sender?.username}</span>{' '}
                  {config.label}
                  {n.post && <span className="font-medium"> on "{n.post.title}"</span>}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                </p>
              </div>
              {!n.isRead && <div className="w-2 h-2 rounded-full bg-reddit-blue flex-shrink-0 mt-1" />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
