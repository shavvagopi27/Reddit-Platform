import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../features/auth/authSlice';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [localError, setLocalError] = useState('');

  useEffect(() => { dispatch(clearError()); }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (form.password !== form.confirm) return setLocalError('Passwords do not match');
    if (form.password.length < 6) return setLocalError('Password must be at least 6 characters');

    const result = await dispatch(registerUser({ username: form.username, email: form.email, password: form.password }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created! Welcome!');
      navigate('/');
    }
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-reddit-dark flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="card p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-reddit-orange rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-xl">R</span>
            </div>
            <h1 className="text-xl font-bold">Sign Up</h1>
            <p className="text-sm text-gray-500 dark:text-reddit-dark-muted mt-1">Join the community</p>
          </div>

          {displayError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded p-3 mb-4">
              {displayError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: 'Username', key: 'username', type: 'text', placeholder: 'cool_username' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'you@example.com' },
              { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
              { label: 'Confirm Password', key: 'confirm', type: 'password', placeholder: '••••••••' },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-bold uppercase text-gray-500 dark:text-reddit-dark-muted">{label}</label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="input mt-1"
                  required
                  placeholder={placeholder}
                />
              </div>
            ))}
            <button type="submit" disabled={loading} className="btn-primary w-full py-2">
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <p className="text-xs text-center text-gray-400 mt-3">
            By creating an account you agree to our Terms of Service.
          </p>

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-reddit-dark-border text-center text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-reddit-blue hover:underline font-semibold">Log In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
