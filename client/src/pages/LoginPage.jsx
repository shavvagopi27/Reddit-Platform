import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../features/auth/authSlice';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-reddit-dark flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="card p-8">
          {/* Logo */}
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-reddit-orange rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-xl">R</span>
            </div>
            <h1 className="text-xl font-bold">Log In</h1>
            <p className="text-sm text-gray-500 dark:text-reddit-dark-muted mt-1">
              Welcome back to Reddit Clone
            </p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded p-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase text-gray-500 dark:text-reddit-dark-muted">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="input mt-1"
                required
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-gray-500 dark:text-reddit-dark-muted">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="input mt-1"
                required
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-2">
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-reddit-dark-border text-center text-sm">
            New to Reddit Clone?{' '}
            <Link to="/register" className="text-reddit-blue hover:underline font-semibold">
              Sign Up
            </Link>
          </div>

          {/* Demo credentials */}
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded text-xs text-blue-700 dark:text-blue-300">
            <p className="font-semibold mb-1">Demo accounts:</p>
            <p>alice@example.com / password123</p>
            <p>bob@example.com / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
