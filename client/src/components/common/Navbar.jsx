import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiSearch, FiSun, FiMoon, FiBell, FiPlus, FiUser, FiLogOut, FiBookmark, FiSettings } from 'react-icons/fi';
import { logout } from '../../features/auth/authSlice';
import { toggleTheme } from '../../features/theme/themeSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { isDark } = useSelector((s) => s.theme);

  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setDropdownOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-12 bg-white dark:bg-reddit-dark-card border-b border-gray-200 dark:border-reddit-dark-border flex items-center px-4 gap-3">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 flex-shrink-0">
        <div className="w-8 h-8 bg-reddit-orange rounded-full flex items-center justify-center">
          <span className="text-white font-bold text-sm">R</span>
        </div>
        <span className="hidden sm:block font-bold text-lg dark:text-white">reddit</span>
      </Link>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex-1 max-w-xl">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search Reddit"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 dark:bg-reddit-dark border border-transparent focus:border-reddit-blue focus:bg-white dark:focus:bg-reddit-dark-card rounded-full outline-none dark:text-reddit-dark-text dark:placeholder-reddit-dark-muted"
          />
        </div>
      </form>

      <div className="flex items-center gap-1 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={() => dispatch(toggleTheme())}
          className="btn-ghost p-2 rounded-full"
          aria-label="Toggle theme"
        >
          {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>

        {user ? (
          <>
            {/* New post */}
            <Link to="/submit" className="btn-ghost hidden sm:flex items-center gap-1">
              <FiPlus size={18} />
              <span className="text-sm font-medium">Create</span>
            </Link>

            {/* Notifications */}
            <Link to="/notifications" className="btn-ghost p-2 rounded-full relative">
              <FiBell size={18} />
            </Link>

            {/* User Menu */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 btn-ghost rounded-md px-2"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.username} className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-reddit-orange flex items-center justify-center text-white text-xs font-bold">
                    {user.username[0].toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:block text-sm font-medium max-w-24 truncate">{user.username}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-10 w-56 card shadow-lg py-1 z-50">
                  <Link
                    to={`/u/${user.username}`}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-reddit-dark-border"
                  >
                    <FiUser size={16} />
                    Profile
                  </Link>
                  <Link
                    to="/saved"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-reddit-dark-border"
                  >
                    <FiBookmark size={16} />
                    Saved Posts
                  </Link>
                  <Link
                    to="/settings/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-reddit-dark-border"
                  >
                    <FiSettings size={16} />
                    Settings
                  </Link>
                  <hr className="my-1 border-gray-200 dark:border-reddit-dark-border" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-reddit-dark-border text-red-500"
                  >
                    <FiLogOut size={16} />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-secondary">Log In</Link>
            <Link to="/register" className="btn-primary">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
