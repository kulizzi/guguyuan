import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Settings, AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import clsx from 'clsx';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.username.trim()) newErrors.username = '请输入管理员账号';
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
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        setSuccess(true);
        setTimeout(() => navigate('/admin'), 1000);
      } else {
        setErrors({ submit: data.message || '登录失败' });
      }
    } catch (err) {
      // Demo mode
      if (form.username === 'admin' && form.password === 'admin123') {
        setSuccess(true);
        setTimeout(() => navigate('/admin'), 1000);
      } else {
        setErrors({ submit: '账号或密码错误' });
      }
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6 animate-pulse">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">登录成功！</h2>
            <p className="text-gray-400 mb-6">正在跳转管理后台...</p>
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
              <div className="w-16 h-16 rounded-full bg-gold-500/20 flex items-center justify-center mx-auto mb-4">
                <Settings className="w-8 h-8 text-gold-400" />
              </div>
              <h1 className="text-2xl font-bold text-white">管理员登录</h1>
              <p className="text-gray-400 mt-2">进入后台管理系统</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  管理员账号
                </label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="输入管理员账号"
                  className={clsx(
                    'w-full bg-arena-card border rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none',
                    errors.username ? 'border-red-500' : 'border-white/20 focus:border-gold-500'
                  )}
                />
                {errors.username && (
                  <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.username}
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
                  placeholder="输入密码"
                  className={clsx(
                    'w-full bg-arena-card border rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none',
                    errors.password ? 'border-red-500' : 'border-white/20 focus:border-gold-500'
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
                className="w-full py-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white font-bold text-lg hover:from-gold-400 hover:to-gold-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '登录中...' : '登录管理后台'}
              </button>
            </form>
          </div>

          {/* Demo hint */}
          <div className="mt-6 p-4 rounded-xl bg-arena-card border border-white/10 text-center">
            <p className="text-gray-500 text-sm">
              演示账号: <span className="text-gold-400">admin</span> / <span className="text-gold-400">admin123</span>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
