import React, { useEffect, useState } from 'react';
import { FiBookmark } from 'react-icons/fi';
import api from '../services/api';
import PostCard from '../components/posts/PostCard';

export default function SavedPostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/saved')
      .then(({ data }) => setPosts(data.posts))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold mb-4 flex items-center gap-2">
        <FiBookmark className="text-reddit-blue" /> Saved Posts
      </h1>

      {loading && (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse space-y-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="card p-12 text-center">
          <FiBookmark size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="font-semibold">No saved posts yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Save posts to read them later by clicking the Save button on any post.
          </p>
        </div>
      )}

      <div className="space-y-2">
        {posts.map(post => post && (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
