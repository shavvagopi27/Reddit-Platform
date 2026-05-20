import React from 'react';
import { FiTrendingUp, FiClock, FiStar } from 'react-icons/fi';

const SORTS = [
  { key: 'hot', label: 'Hot', icon: FiTrendingUp },
  { key: 'new', label: 'New', icon: FiClock },
  { key: 'top', label: 'Top', icon: FiStar },
];

export default function SortBar({ sort, onSort }) {
  return (
    <div className="card p-2 flex gap-1 mb-2">
      {SORTS.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => onSort(key)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
            sort === key
              ? 'bg-gray-100 dark:bg-reddit-dark-border text-reddit-blue'
              : 'text-gray-500 dark:text-reddit-dark-muted hover:bg-gray-100 dark:hover:bg-reddit-dark-border'
          }`}
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  );
}
