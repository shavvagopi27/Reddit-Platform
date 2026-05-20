import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-reddit-dark flex items-center justify-center p-4">
      <div className="text-center">
        <div className="text-8xl mb-6">🤔</div>
        <h1 className="text-4xl font-bold mb-2">Page Not Found</h1>
        <p className="text-gray-500 dark:text-reddit-dark-muted mb-6 max-w-md">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary px-8 py-3 text-base">
          Go Home
        </Link>
      </div>
    </div>
  );
}
