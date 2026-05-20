import React, { useState, useEffect, useCallback, useRef } from 'react';
import PostCard from './PostCard';
import PostSkeleton from './PostSkeleton';
import api from '../../services/api';

export default function PostFeed({ sort = 'hot', communityId, userId }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const observer = useRef(null);
  const lastPostRef = useCallback(node => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) setPage(p => p + 1);
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  const fetchPosts = useCallback(async (pageNum, reset = false) => {
    if (loading) return;
    setLoading(true);
    try {
      const params = { sort, page: pageNum, limit: 20 };
      if (communityId) params.communityId = communityId;
      const { data } = await api.get('/posts', { params });

      setPosts(prev => reset ? data.posts : [...prev, ...data.posts]);
      setHasMore(data.hasMore);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, [sort, communityId]);

  // Reset when sort or community changes
  useEffect(() => {
    setPosts([]);
    setPage(1);
    setHasMore(true);
    setInitialLoad(true);
    fetchPosts(1, true);
  }, [sort, communityId]);

  // Fetch next pages
  useEffect(() => {
    if (page > 1) fetchPosts(page);
  }, [page]);

  const handleDelete = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  if (initialLoad) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => <PostSkeleton key={i} />)}
      </div>
    );
  }

  if (!initialLoad && posts.length === 0) {
    return (
      <div className="card p-12 text-center">
        <p className="text-4xl mb-4">📭</p>
        <p className="font-semibold text-lg">No posts yet</p>
        <p className="text-gray-500 dark:text-reddit-dark-muted text-sm">Be the first to post!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {posts.map((post, index) => {
        const isLast = index === posts.length - 1;
        return (
          <div key={post.id} ref={isLast ? lastPostRef : null}>
            <PostCard post={post} onDelete={handleDelete} />
          </div>
        );
      })}
      {loading && !initialLoad && (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => <PostSkeleton key={i} />)}
        </div>
      )}
      {!hasMore && posts.length > 0 && (
        <div className="text-center py-8 text-gray-400 dark:text-reddit-dark-muted text-sm">
          You've reached the end!
        </div>
      )}
    </div>
  );
}
