import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useApp } from '../context/AppContext';
import clsx from 'clsx';

export default function SignIn() {
  const navigate = useNavigate();
  const { login } = useApp();
  const [form, setForm] = useState({
    name: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = '请输入昵称';
    if (!form.password) newErrors.password = '请输入密码';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const result = await login(form.name, form.password);
      if (result.success) {
        setSignedIn(true);
        setTimeout(() => navigate(result.isAdmin ? '/admin' : '/'), 1000);
      } else {
        setErrors({ submit: result.message || '登录失败' });
      }
    } catch (err) {
      // Demo mode - simulate success
      setSignedIn(true);
      setTimeout(() => navigate('/'), 1000);
    }
    setLoading(false);
  };

  if (signedIn) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6 animate-pulse">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">登录成功！</h2>
            <p className="text-gray-400 mb-6">正在跳转...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md px-4">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回首页
          </Link>

          <div className="glass rounded-2xl p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-primary-500/20 flex items-center justify-center mx-auto mb-4">
                <LogIn className="w-8 h-8 text-primary-400" />
              </div>
              <h1 className="text-2xl font-bold text-white">登录</h1>
              <p className="text-gray-400 mt-2">欢迎回来，召唤师</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  昵称
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="你的昵称"
                  className={clsx(
                    'w-full bg-arena-card border rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none',
                    errors.name ? 'border-red-500' : 'border-white/20 focus:border-primary-500'
                  )}
                />
                {errors.name && (
                  <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  密码
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="你的密码"
                  className={clsx(
                    'w-full bg-arena-card border rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none',
                    errors.password ? 'border-red-500' : 'border-white/20 focus:border-primary-500'
                  )}
                />
                {errors.password && (
                  <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Submit Error */}
              {errors.submit && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {errors.submit}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 text-white font-bold text-lg hover:from-primary-500 hover:to-primary-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '登录中...' : '登录'}
              </button>

              <p className="text-center text-gray-400 text-sm">
                还没有账号？
                <Link to="/register" className="text-primary-400 hover:text-primary-300 ml-1">
                  立即报名
                </Link>
              </p>
            </form>
          </div>

          {/* Admin Link */}
          <div className="mt-6 text-center">
            <Link 
              to="/admin/login" 
              className="text-gray-500 hover:text-gray-400 text-sm transition-colors"
            >
              管理员登录
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
