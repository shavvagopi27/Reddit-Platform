import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import api from '../services/api';
import PostCard from '../components/posts/PostCard';

const TABS = ['All', 'Posts', 'Communities', 'Users'];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [tab, setTab] = useState('All');
  const [results, setResults] = useState({ posts: [], communities: [], users: [] });
  const [loading, setLoading] = useState(false);
  const [inputVal, setInputVal] = useState(query);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    const type = tab === 'All' ? 'all' : tab.toLowerCase();
    api.get('/search', { params: { q: query, type } })
      .then(({ data }) => setResults(data))
      .finally(() => setLoading(false));
  }, [query, tab]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputVal.trim()) setSearchParams({ q: inputVal.trim() });
  };

  const hasResults = results.posts?.length || results.communities?.length || results.users?.length;

  return (
    <div>
      <form onSubmit={handleSearch} className="mb-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            placeholder="Search Reddit Clone"
            className="input pl-10 text-base py-3"
          />
        </div>
      </form>

      {query && (
        <p className="text-sm text-gray-500 dark:text-reddit-dark-muted mb-4">
          Search results for "<strong>{query}</strong>"
        </p>
      )}

      {/* Tabs */}
      <div className="card mb-4 flex border-b border-gray-200 dark:border-reddit-dark-border">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === t ? 'border-reddit-blue text-reddit-blue' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading && (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse space-y-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && query && !hasResults && (
        <div className="card p-12 text-center">
          <FiSearch size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="font-semibold">No results for "{query}"</p>
          <p className="text-sm text-gray-400 mt-1">Try different keywords</p>
        </div>
      )}

      {!loading && (
        <div className="space-y-4">
          {/* Posts */}
          {(tab === 'All' || tab === 'Posts') && results.posts?.length > 0 && (
            <div>
              {tab === 'All' && <h2 className="font-semibold mb-2 text-sm uppercase text-gray-500">Posts</h2>}
              <div className="space-y-2">
                {results.posts.map(post => <PostCard key={post.id} post={post} compact />)}
              </div>
            </div>
          )}

          {/* Communities */}
          {(tab === 'All' || tab === 'Communities') && results.communities?.length > 0 && (
            <div>
              {tab === 'All' && <h2 className="font-semibold mb-2 text-sm uppercase text-gray-500">Communities</h2>}
              <div className="space-y-2">
                {results.communities.map(c => (
                  <Link key={c.id} to={`/r/${c.name}`} className="card p-4 flex items-center gap-3 hover:border-gray-400 block">
                    <div className="w-10 h-10 rounded-full bg-reddit-orange flex items-center justify-center text-white font-bold">
                      {c.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold">r/{c.name}</p>
                      <p className="text-xs text-gray-400">{c.memberCount?.toLocaleString()} members</p>
                      {c.description && <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{c.description}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Users */}
          {(tab === 'All' || tab === 'Users') && results.users?.length > 0 && (
            <div>
              {tab === 'All' && <h2 className="font-semibold mb-2 text-sm uppercase text-gray-500">Users</h2>}
              <div className="space-y-2">
                {results.users.map(u => (
                  <Link key={u.id} to={`/u/${u.username}`} className="card p-4 flex items-center gap-3 hover:border-gray-400 block">
                    {u.avatarUrl ? (
                      <img src={u.avatarUrl} alt={u.username} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-reddit-orange flex items-center justify-center text-white font-bold">
                        {u.username[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">u/{u.username}</p>
                      <p className="text-xs text-gray-400">{u.karma?.toLocaleString()} karma</p>
                      {u.bio && <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{u.bio}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
