import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { FiCalendar, FiAward, FiEdit2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import PostCard from '../components/posts/PostCard';

const TABS = ['Posts', 'Comments'];

export default function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState('Posts');
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/users/${username}`),
      api.get(`/users/${username}/posts`),
      api.get(`/users/${username}/comments`),
    ])
      .then(([profileRes, postsRes, commentsRes]) => {
        setProfile(profileRes.data.user);
        setIsFollowing(profileRes.data.user.isFollowing);
        setPosts(postsRes.data.posts);
        setComments(commentsRes.data.comments);
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [username, navigate]);

  const handleFollow = async () => {
    if (!currentUser) return navigate('/login');
    try {
      const { data } = await api.post(`/users/${username}/follow`);
      setIsFollowing(data.following);
      toast.success(data.following ? `Following u/${username}` : `Unfollowed u/${username}`);
    } catch {
      toast.error('Failed to update follow');
    }
  };

  if (loading) return (
    <div className="animate-pulse space-y-4">
      <div className="card p-6 flex gap-4">
        <div className="skeleton w-20 h-20 rounded-full" />
        <div className="space-y-2 flex-1">
          <div className="skeleton h-6 w-40 rounded" />
          <div className="skeleton h-4 w-64 rounded" />
        </div>
      </div>
    </div>
  );

  if (!profile) return null;

  const isOwn = currentUser?.username === username;

  return (
    <div className="max-w-2xl">
      {/* Profile Card */}
      <div className="card mb-4">
        <div className="h-16 bg-gradient-to-r from-reddit-orange to-orange-300 rounded-t-md" />
        <div className="p-4 -mt-8">
          <div className="flex items-end gap-3 mb-3">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.username} className="w-16 h-16 rounded-full border-4 border-white dark:border-reddit-dark-card object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-full border-4 border-white dark:border-reddit-dark-card bg-reddit-orange flex items-center justify-center text-white text-2xl font-bold">
                {profile.username[0].toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold">u/{profile.username}</h1>
            </div>
            {isOwn ? (
              <Link to="/settings/profile" className="btn-secondary flex items-center gap-1">
                <FiEdit2 size={14} /> Edit Profile
              </Link>
            ) : currentUser && (
              <button onClick={handleFollow} className={isFollowing ? 'btn-secondary' : 'btn-primary'}>
                {isFollowing ? 'Unfollow' : 'Follow'}
              </button>
            )}
          </div>

          {profile.bio && <p className="text-sm text-gray-600 dark:text-reddit-dark-muted mb-3">{profile.bio}</p>}

          <div className="flex gap-4 text-sm text-gray-500 dark:text-reddit-dark-muted">
            <span className="flex items-center gap-1">
              <FiAward size={14} className="text-reddit-orange" />
              {profile.karma?.toLocaleString()} karma
            </span>
            <span className="flex items-center gap-1">
              <FiCalendar size={14} />
              Joined {format(new Date(profile.createdAt), 'MMM yyyy')}
            </span>
          </div>

          <div className="flex gap-4 mt-3 text-sm">
            <span><strong>{profile._count?.posts || 0}</strong> posts</span>
            <span><strong>{profile._count?.comments || 0}</strong> comments</span>
            <span><strong>{profile._count?.followers || 0}</strong> followers</span>
            <span><strong>{profile._count?.following || 0}</strong> following</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card mb-4">
        <div className="flex border-b border-gray-200 dark:border-reddit-dark-border">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${
                tab === t ? 'border-reddit-blue text-reddit-blue' : 'border-transparent text-gray-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {tab === 'Posts' ? (
        <div className="space-y-2">
          {posts.length === 0 ? (
            <div className="card p-8 text-center text-gray-400">No posts yet</div>
          ) : posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {comments.length === 0 ? (
            <div className="card p-8 text-center text-gray-400">No comments yet</div>
          ) : comments.map(comment => (
            <div key={comment.id} className="card p-4">
              <p className="text-xs text-gray-400 mb-1">
                on <Link to={`/r/${comment.post?.community?.name}/post/${comment.postId}`} className="text-reddit-blue hover:underline">{comment.post?.title}</Link>
              </p>
              <p className="text-sm">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
