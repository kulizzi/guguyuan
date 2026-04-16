import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sword, Trophy, Users, Calendar, UserPlus, LogIn, LogOut, Settings, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import clsx from 'clsx';

export default function Navbar() {
  const { user, isAdmin, logout } = useApp();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { to: '/', icon: Sword, label: '首页' },
    { to: '/schedule', icon: Calendar, label: '赛程' },
    { to: '/players', icon: Users, label: '选手' },
    { to: '/rules', icon: Trophy, label: '规则' },
  ];

  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center">
              <Sword className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gold-gradient">咕咕院擂台赛</h1>
              <p className="text-xs text-gray-400 -mt-1">LOL ARENA</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-all"
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* User Actions */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to={`/player/${user.id}`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600/20 text-primary-400 hover:bg-primary-600/30 transition-all"
                >
                  <span>{user.name}</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-500/20 text-gold-400 hover:bg-gold-500/30 transition-all"
                  >
                    <Settings className="w-4 h-4" />
                    <span>管理</span>
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>报名</span>
                </Link>
                <Link
                  to="/signin"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-600 text-gray-300 hover:text-white hover:border-gray-500 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>登录</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-gray-400 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/10"
                onClick={() => setMobileOpen(false)}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
              {user ? (
                <>
                  <Link
                    to={`/player/${user.id}`}
                    className="flex items-center gap-3 px-4 py-3 text-primary-400"
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>{user.name}</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-3 px-4 py-3 text-gold-400"
                      onClick={() => setMobileOpen(false)}
                    >
                      <Settings className="w-5 h-5" />
                      <span>管理后台</span>
                    </Link>
                  )}
                  <button
                    onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white w-full"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>退出登录</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="flex items-center gap-3 px-4 py-3 text-primary-400"
                    onClick={() => setMobileOpen(false)}
                  >
                    <UserPlus className="w-5 h-5" />
                    <span>报名参赛</span>
                  </Link>
                  <Link
                    to="/signin"
                    className="flex items-center gap-3 px-4 py-3 text-gray-300"
                    onClick={() => setMobileOpen(false)}
                  >
                    <LogIn className="w-5 h-5" />
                    <span>登录</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
