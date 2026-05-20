import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiPlus, FiTrendingUp } from 'react-icons/fi';
import api from '../../services/api';

export default function Sidebar() {
  const { user } = useSelector((s) => s.auth);
  const [communities, setCommunities] = useState([]);

  useEffect(() => {
    if (user) {
      api.get('/communities/mine').then(({ data }) => setCommunities(data.communities)).catch(() => {});
    } else {
      api.get('/communities?limit=5&sort=members').then(({ data }) => setCommunities(data.communities)).catch(() => {});
    }
  }, [user]);

  return (
    <div className="space-y-4">
      {/* Home Card */}
      <div className="card p-4">
        <div className="h-20 bg-gradient-to-br from-reddit-orange to-orange-400 rounded-md mb-3 flex items-end p-2">
          <span className="text-white font-bold text-sm">🏠 Home</span>
        </div>
        <p className="text-sm text-gray-600 dark:text-reddit-dark-muted mb-4">
          Your personal Reddit frontpage. Come here to check in with your favorite communities.
        </p>
        <div className="space-y-2">
          <Link to="/submit" className="btn-primary w-full text-center block">
            Create Post
          </Link>
          <Link to="/create-community" className="btn-secondary w-full text-center block">
            Create Community
          </Link>
        </div>
      </div>

      {/* Top Communities */}
      <div className="card p-4">
        <div className="flex items-center gap-2 mb-3">
          <FiTrendingUp size={16} className="text-reddit-orange" />
          <h3 className="font-semibold text-sm">
            {user ? 'My Communities' : 'Top Communities'}
          </h3>
        </div>
        <div className="space-y-2">
          {communities.map((c, i) => (
            <Link
              key={c.id}
              to={`/r/${c.name}`}
              className="flex items-center gap-2 group hover:bg-gray-50 dark:hover:bg-reddit-dark-border rounded px-1 py-1"
            >
              <span className="text-xs text-gray-400 w-4">{i + 1}</span>
              {c.iconUrl ? (
                <img src={c.iconUrl} alt={c.name} className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-reddit-orange flex items-center justify-center text-white text-xs font-bold">
                  {c.name[0].toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate group-hover:text-reddit-blue">r/{c.name}</p>
                <p className="text-xs text-gray-400">{(c.memberCount || 0).toLocaleString()} members</p>
              </div>
            </Link>
          ))}
          {communities.length === 0 && (
            <p className="text-sm text-gray-400">No communities yet.</p>
          )}
        </div>
        <Link to="/create-community" className="mt-3 flex items-center gap-1 text-sm text-reddit-blue hover:underline">
          <FiPlus size={14} />
          Create Community
        </Link>
      </div>

      {/* Footer links */}
      <div className="text-xs text-gray-400 dark:text-reddit-dark-muted flex flex-wrap gap-x-2 gap-y-1 px-1">
        {['Help', 'About', 'Careers', 'Privacy', 'Terms'].map(link => (
          <span key={link} className="hover:underline cursor-pointer">{link}</span>
        ))}
        <span>Reddit Clone © 2024</span>
      </div>
    </div>
  );
}
