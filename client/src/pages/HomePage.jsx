import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PostFeed from '../components/posts/PostFeed';
import SortBar from '../components/posts/SortBar';

export default function HomePage() {
  const { user } = useSelector((s) => s.auth);
  const [sort, setSort] = useState('hot');

  return (
    <div>
      {/* Create post bar */}
      <div className="card p-2 flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-reddit-dark-border flex-shrink-0" />
        <Link
          to="/submit"
          className="flex-1 bg-gray-100 dark:bg-reddit-dark border border-gray-300 dark:border-reddit-dark-border rounded text-sm text-gray-400 px-3 py-2 hover:border-reddit-blue hover:bg-white dark:hover:bg-reddit-dark-card cursor-text"
        >
          Create Post
        </Link>
      </div>

      <SortBar sort={sort} onSort={setSort} />
      <PostFeed sort={sort} />
    </div>
  );
}
