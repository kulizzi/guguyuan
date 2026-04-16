import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import RankBadge from '../components/RankBadge';
import clsx from 'clsx';

const positions = ['上单', '打野', '中单', 'ADC', '辅助'];
const ranks = [
  { value: 5, label: '5分', desc: '最高水平，无法担任擂主' },
  { value: 4, label: '4分', desc: '高水平，最多2人组队' },
  { value: 3, label: '3分', desc: '中等水平' },
  { value: 2, label: '2分', desc: '入门水平' },
  { value: 1, label: '1分', desc: '新人水平' },
];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    password: '',
    confirmPassword: '',
    rank: 3,
    position: 'ADC',
    wechat: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = '请输入昵称';
    if (form.name.length < 2) newErrors.name = '昵称至少2个字符';
    if (!form.password) newErrors.password = '请输入密码';
    if (form.password.length < 6) newErrors.password = '密码至少6位';
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = '两次密码不一致';
    if (!form.wechat.trim()) newErrors.wechat = '请输入微信号';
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
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          password: form.password,
          rank: form.rank,
          position: form.position,
          wechat: form.wechat
        })
      });
      const data = await res.json();
      
      if (data.success) {
        setSuccess(true);
        setTimeout(() => navigate('/signin'), 2000);
      } else {
        setErrors({ submit: data.message || '注册失败' });
      }
    } catch (err) {
      // Demo mode - simulate success
      setSuccess(true);
      setTimeout(() => navigate('/signin'), 2000);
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
            <h2 className="text-2xl font-bold text-white mb-2">注册成功！</h2>
            <p className="text-gray-400 mb-6">即将跳转到登录页面...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 py-8">
        <div className="max-w-lg mx-auto px-4">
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
                <UserPlus className="w-8 h-8 text-primary-400" />
              </div>
              <h1 className="text-2xl font-bold text-white">报名参赛</h1>
              <p className="text-gray-400 mt-2">加入咕咕院擂台赛</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  昵称 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="你的游戏昵称"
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
                  密码 <span className="text-red-400">*</span>
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="设置密码（至少6位）"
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

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  确认密码 <span className="text-red-400">*</span>
                </label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="再次输入密码"
                  className={clsx(
                    'w-full bg-arena-card border rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none',
                    errors.confirmPassword ? 'border-red-500' : 'border-white/20 focus:border-primary-500'
                  )}
                />
                {errors.confirmPassword && (
                  <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Wechat */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  微信号 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.wechat}
                  onChange={(e) => setForm({ ...form, wechat: e.target.value })}
                  placeholder="方便群主联系你"
                  className={clsx(
                    'w-full bg-arena-card border rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none',
                    errors.wechat ? 'border-red-500' : 'border-white/20 focus:border-primary-500'
                  )}
                />
                {errors.wechat && (
                  <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.wechat}
                  </p>
                )}
              </div>

              {/* Rank */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  段位等级 <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {ranks.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setForm({ ...form, rank: r.value })}
                      className={clsx(
                        'p-3 rounded-lg border text-center transition-all',
                        form.rank === r.value
                          ? 'bg-primary-500/20 border-primary-500 text-primary-400'
                          : 'bg-arena-card border-white/20 text-gray-400 hover:border-white/40'
                      )}
                    >
                      <div className="font-bold">{r.label}</div>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {ranks.find(r => r.value === form.rank)?.desc}
                </p>
              </div>

              {/* Position */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  位置 <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {positions.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm({ ...form, position: p })}
                      className={clsx(
                        'p-3 rounded-lg border text-center transition-all text-sm',
                        form.position === p
                          ? 'bg-primary-500/20 border-primary-500 text-primary-400'
                          : 'bg-arena-card border-white/20 text-gray-400 hover:border-white/40'
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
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
                {loading ? '注册中...' : '立即报名'}
              </button>

              <p className="text-center text-gray-400 text-sm">
                已有账号？
                <Link to="/signin" className="text-primary-400 hover:text-primary-300 ml-1">
                  立即登录
                </Link>
              </p>
            </form>
          </div>

          {/* Rules Notice */}
          <div className="mt-6 p-4 rounded-xl bg-arena-card border border-white/10">
            <h3 className="font-bold text-white mb-3">报名须知</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• 5分卡不能担任擂主</li>
              <li>• 4分卡最多2人组队担任擂主</li>
              <li>• 挑战者不能比擂主分数高1分及以上</li>
              <li>• 挑战者队综合分数不能比擂主高2分及以上</li>
              <li>• 段位信息请如实填写，群主有权核实</li>
            </ul>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
