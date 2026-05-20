import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiUsers, FiCalendar, FiPlus } from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../services/api';
import PostFeed from '../components/posts/PostFeed';
import SortBar from '../components/posts/SortBar';

export default function CommunityPage() {
  const { communityName } = useParams();
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [community, setCommunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);
  const [sort, setSort] = useState('hot');

  useEffect(() => {
    api.get(`/communities/${communityName}`)
      .then(({ data }) => {
        setCommunity(data.community);
        setIsMember(data.community.isMember);
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [communityName, navigate]);

  const handleJoin = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post(`/communities/${communityName}/join`);
      setIsMember(data.joined);
      setCommunity(prev => ({
        ...prev,
        memberCount: prev.memberCount + (data.joined ? 1 : -1),
      }));
      toast.success(data.joined ? `Joined r/${communityName}!` : `Left r/${communityName}`);
    } catch {
      toast.error('Failed to update membership');
    }
  };

  if (loading) return (
    <div className="animate-pulse space-y-4">
      <div className="skeleton h-32 w-full rounded-md" />
      <div className="skeleton h-8 w-48 rounded" />
    </div>
  );

  if (!community) return null;

  return (
    <div>
      {/* Banner */}
      <div className="card mb-4 overflow-hidden">
        <div
          className="h-20 sm:h-32 bg-gradient-to-r from-reddit-orange to-orange-300"
          style={community.bannerUrl ? { backgroundImage: `url(${community.bannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
        />
        <div className="p-4">
          <div className="flex items-end gap-3 -mt-8 mb-3">
            <div className="w-16 h-16 rounded-full border-4 border-white dark:border-reddit-dark-card bg-reddit-orange flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
              style={community.iconUrl ? { backgroundImage: `url(${community.iconUrl})`, backgroundSize: 'cover' } : {}}
            >
              {!community.iconUrl && community.name[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold">r/{community.name}</h1>
            </div>
            <button
              onClick={handleJoin}
              className={isMember ? 'btn-secondary' : 'btn-primary'}
            >
              {isMember ? 'Leave' : 'Join'}
            </button>
          </div>

          {community.description && (
            <p className="text-sm text-gray-600 dark:text-reddit-dark-muted mb-3">{community.description}</p>
          )}

          <div className="flex gap-4 text-sm text-gray-500 dark:text-reddit-dark-muted">
            <span className="flex items-center gap-1">
              <FiUsers size={14} />
              {community.memberCount?.toLocaleString()} members
            </span>
            <span className="flex items-center gap-1">
              <FiCalendar size={14} />
              Created {format(new Date(community.createdAt), 'MMM d, yyyy')}
            </span>
          </div>
        </div>
      </div>

      {/* Create post bar */}
      <div className="card p-2 flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-reddit-dark-border flex-shrink-0" />
        <Link
          to={`/submit?community=${community.id}&communityName=${community.name}`}
          className="flex-1 bg-gray-100 dark:bg-reddit-dark border border-gray-300 dark:border-reddit-dark-border rounded text-sm text-gray-400 px-3 py-2 hover:border-reddit-blue hover:bg-white dark:hover:bg-reddit-dark-card"
        >
          Create Post
        </Link>
      </div>

      <SortBar sort={sort} onSort={setSort} />
      <PostFeed sort={sort} communityId={community.id} />
    </div>
  );
}
