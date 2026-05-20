import React from 'react';

export default function PostSkeleton() {
  return (
    <div className="card flex">
      <div className="w-10 flex-shrink-0 bg-gray-50 dark:bg-black/10 rounded-l-md" />
      <div className="flex-1 p-3 space-y-2">
        <div className="flex gap-2">
          <div className="skeleton h-3 w-20 rounded" />
          <div className="skeleton h-3 w-16 rounded" />
          <div className="skeleton h-3 w-24 rounded" />
        </div>
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="flex gap-4 mt-2">
          <div className="skeleton h-6 w-24 rounded" />
          <div className="skeleton h-6 w-16 rounded" />
          <div className="skeleton h-6 w-12 rounded" />
        </div>
      </div>
    </div>
  );
}
