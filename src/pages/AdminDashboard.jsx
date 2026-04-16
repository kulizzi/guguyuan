import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings, Users, Calendar, Trophy, Plus, Edit, Trash2,
  Check, X, LogOut, AlertCircle, TrendingUp, TrendingDown, Save,
  ChevronDown, ChevronUp, UserPlus
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TeamCard from '../components/TeamCard';
import clsx from 'clsx';

const POSITIONS = ['上单', '打野', '中单', 'ADC', '辅助'];
const RANK_LABELS = { 5: '5分', 4: '4分', 3: '3分', 2: '2分', 1: '1分' };
const RANK_COLORS = { 5: 'text-gray-400', 4: 'text-blue-400', 3: 'text-green-400', 2: 'text-yellow-400', 1: 'text-orange-400' };

function TeamForm({ players, onSubmit, onCancel, editingTeam = null }) {
  const [teamName, setTeamName] = useState(editingTeam?.name || '');
  const [captainId, setCaptainId] = useState(editingTeam?.captainId || '');
  const [selections, setSelections] = useState(() => {
    if (editingTeam?.members) {
      const map = {};
      editingTeam.members.forEach(m => { map[m.position] = m.id; });
      return map;
    }
    return {};
  });
  const [error, setError] = useState('');

  // 过滤出没有队伍的选手
  const availablePlayers = (players || []).filter(p => {
    if (!p.teamId) return true;
    if (editingTeam && p.teamId === editingTeam.id) return true;
    return false;
  });

  const handleSubmit = () => {
    if (!teamName.trim()) { setError('请输入队名'); return; }
    const memberIds = Object.values(selections).filter(Boolean);
    if (memberIds.length !== 5) { setError('必须选择恰好5名成员'); return; }
    if (new Set(memberIds).size !== 5) { setError('不能选择重复成员'); return; }
    const captain = memberIds.includes(captainId) ? captainId : memberIds[0];
    onSubmit({ name: teamName.trim(), captainId: captain, memberIds });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">队名</label>
        <input value={teamName} onChange={e => setTeamName(e.target.value)}
          className="w-full bg-arena-card border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold-500"
          placeholder="给队伍起个名字" />
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-300">阵容（每个位置选一人）</label>
        {POSITIONS.map(pos => (
          <div key={pos} className="flex items-center gap-3">
            <span className="w-14 text-sm text-gray-400">{pos}</span>
            <select value={selections[pos] || ''}
              onChange={e => setSelections({ ...selections, [pos]: e.target.value })}
              className="flex-1 bg-arena-card border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold-500">
              <option value="">-- 选择选手 --</option>
              {availablePlayers.filter(p => p.position === pos || !selections[pos] || selections[pos] === p.id).map(p => (
                <option key={p.id} value={p.id}>{p.name} ({RANK_LABELS[p.rank]})</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={handleSubmit}
          className="flex-1 py-3 rounded-lg bg-gold-500 text-white font-bold hover:bg-gold-400 flex items-center justify-center gap-2">
          <Save className="w-4 h-4" /> 保存队伍
        </button>
        <button onClick={onCancel}
          className="px-6 py-3 rounded-lg border border-gray-600 text-gray-400 hover:text-white">
          取消
        </button>
      </div>

      {/* 已选阵容预览 */}
      <div className="mt-4 p-3 rounded-lg bg-arena-card border border-white/10">
        <div className="text-xs text-gray-400 mb-2">已选阵容</div>
        <div className="flex gap-2 flex-wrap">
          {POSITIONS.map(pos => {
            const pid = selections[pos];
            const player = availablePlayers.find(p => p.id === pid);
            return (
              <div key={pos} className="px-2 py-1 rounded bg-primary-500/20 text-primary-400 text-xs">
                {pos}: {player ? player.name : '—'}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('teams');
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [matches, setMatches] = useState([]);
  const [signedPlayers, setSignedPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('adminToken'));
  const [msg, setMsg] = useState('');
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);

  // 赛程表单
  const [scheduleForm, setScheduleForm] = useState({ date: '', time: '20:00', defenderTeamId: '', challengerTeamId: '', bounty: 200, weekNumber: 1 });

  const api = (path, options = {}) => fetch(`/api/admin${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, ...options.headers }
  }).then(r => r.json());

  useEffect(() => {
    if (!token) { navigate('/admin'); return; }
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    const [p, t, m, cur] = await Promise.all([
      api('/players'),
      api('/teams'),
      fetch('/api/matches').then(r => r.json()),
      fetch('/api/matches/current').then(r => r.json()),
    ]);
    setPlayers(p.players || []);
    setTeams(t.teams || []);
    setMatches(m.matches || []);
    if (cur.match?.weekNumber) {
      setScheduleForm(f => ({ ...f, weekNumber: cur.match.weekNumber, date: cur.match.date || '' }));
    }
    // 加载本周签到
    if (cur.weekNumber) {
      const s = await fetch(`/api/matches/signups/${cur.weekNumber}`).then(r => r.json());
      setSignedPlayers(s.players || []);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/');
  };

  const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };

  // 创建队伍
  const handleCreateTeam = async ({ name, captainId, memberIds }) => {
    const res = await api('/teams', { method: 'POST', body: JSON.stringify({ name, captainId, memberIds }) });
    if (res.success) {
      showMsg('队伍创建成功！');
      setShowTeamForm(false);
      loadAll();
    } else {
      showMsg(res.message || '创建失败');
    }
  };

  // 删除队伍
  const handleDeleteTeam = async (id) => {
    if (!confirm('确定删除该队伍？队员将变为无队伍状态。')) return;
    const res = await api(`/teams/${id}`, { method: 'DELETE' });
    if (res.success) { showMsg('队伍已删除'); loadAll(); }
    else showMsg(res.message);
  };

  // 保存赛程
  const handleSaveSchedule = async () => {
    const res = await api('/matches', {
      method: 'POST',
      body: JSON.stringify({ ...scheduleForm, weekNumber: parseInt(scheduleForm.weekNumber) })
    });
    if (res.success) { showMsg('赛程保存成功！'); loadAll(); }
    else showMsg(res.message);
  };

  // 录入结果
  const handleRecordResult = async (matchId, result) => {
    if (!confirm(`确认 ${result === 'defender_win' ? '擂主' : '挑战者'} 获胜？\n该队伍全部5名成员分数将同时更新。`)) return;
    const res = await api(`/matches/${matchId}/result`, { method: 'POST', body: JSON.stringify({ result }) });
    if (res.success) { showMsg(res.message); loadAll(); }
    else showMsg(res.message);
  };

  // 确认签到
  const handleConfirmSignup = async (signupUserId) => {
    const res = await api(`/signups/${signupUserId}/confirm`, { method: 'POST' });
    if (res.success) { showMsg('签到已确认'); loadAll(); }
  };

  // 调整分数
  const handleScoreChange = async (playerId, change) => {
    await api(`/players/${playerId}/score`, {
      method: 'POST',
      body: JSON.stringify({ change, reason: '管理员调整' })
    });
    loadAll();
  };

  // 删除选手
  const handleDeletePlayer = async (playerId, playerName) => {
    if (!confirm(`确定删除选手 "${playerName}"？此操作不可恢复！`)) return;
    const res = await api(`/players/${playerId}`, { method: 'DELETE' });
    if (res.success) { showMsg('选手已删除'); loadAll(); }
    else showMsg(res.message || '删除失败');
  };

  const tabs = [
    { id: 'teams', label: '队伍管理', icon: Users },
    { id: 'schedule', label: '赛程设置', icon: Calendar },
    { id: 'signin', label: '本周签到', icon: Check },
    { id: 'results', label: '录入结果', icon: Trophy },
    { id: 'players', label: '选手管理', icon: Settings },
  ];

  const pendingMatches = matches.filter(m => m.status !== 'completed');

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Settings className="w-8 h-8 text-gold-400" />
                管理后台
              </h1>
              <p className="text-gray-400 mt-2">咕咕院擂台赛 · 队伍制比赛管理</p>
            </div>
            <button onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-600 text-gray-400 hover:text-white">
              <LogOut className="w-4 h-4" /> 退出
            </button>
          </div>

          {msg && (
            <div className="mb-6 p-4 rounded-lg bg-gold-500/20 border border-gold-500/30 text-gold-400 flex items-center gap-2">
              <Check className="w-4 h-4" /> {msg}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={clsx('flex items-center gap-2 px-4 py-3 rounded-lg font-medium whitespace-nowrap',
                  activeTab === tab.id
                    ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30'
                    : 'bg-arena-card text-gray-400 hover:text-white border border-transparent')}>
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* ========== 队伍管理 ========== */}
          {activeTab === 'teams' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">所有队伍</h2>
                <button onClick={() => { setEditingTeam(null); setShowTeamForm(true); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-500 text-white font-bold hover:bg-gold-400">
                  <Plus className="w-4 h-4" /> 新建队伍
                </button>
              </div>

              {showTeamForm && (
                <div className="glass rounded-xl p-6 border border-gold-500/30">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-gold-400" />
                    {editingTeam ? '编辑队伍' : '创建新队伍'}
                  </h3>
                  <TeamForm players={players} onSubmit={handleCreateTeam}
                    onCancel={() => setShowTeamForm(false)} editingTeam={editingTeam} />
                </div>
              )}

              {teams.length === 0 && !showTeamForm ? (
                <div className="glass rounded-xl p-12 text-center">
                  <Users className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                  <p className="text-gray-400 mb-4">还没有任何队伍</p>
                  <button onClick={() => setShowTeamForm(true)}
                    className="px-6 py-3 rounded-lg bg-gold-500 text-white font-bold">
                    立即创建第一支队伍
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teams.map(team => (
                    <div key={team.id} className="relative">
                      <TeamCard team={team} />
                      <div className="absolute top-3 right-3 flex gap-2">
                        <button onClick={() => { setEditingTeam(team); setShowTeamForm(true); }}
                          className="p-1.5 rounded bg-arena-card hover:bg-white/10 text-gray-400 hover:text-white">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteTeam(team.id)}
                          className="p-1.5 rounded bg-arena-card hover:bg-red-500/20 text-gray-400 hover:text-red-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 未组队选手 */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4">待组队的选手</h3>
                <div className="flex flex-wrap gap-2">
                  {players.filter(p => !p.teamId).length === 0 ? (
                    <p className="text-gray-500 text-sm">所有选手都已组队</p>
                  ) : players.filter(p => !p.teamId).map(p => (
                    <div key={p.id} className="px-3 py-2 rounded-lg bg-arena-card border border-white/10 flex items-center gap-2">
                      <span className="text-white text-sm">{p.name}</span>
                      <span className={clsx('text-xs', RANK_COLORS[p.rank])}>{RANK_LABELS[p.rank]}</span>
                      <span className="text-xs text-gray-500">{p.position}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========== 赛程设置 ========== */}
          {activeTab === 'schedule' && (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="glass rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                  <Calendar className="w-6 h-6 text-gold-400" />
                  设置本周赛程
                </h2>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-300 mb-2">周次</label>
                      <input type="number" value={scheduleForm.weekNumber}
                        onChange={e => setScheduleForm({ ...scheduleForm, weekNumber: e.target.value })}
                        className="w-full bg-arena-card border border-white/20 rounded-lg px-4 py-3 text-white" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-300 mb-2">比赛日期</label>
                      <input type="date" value={scheduleForm.date}
                        onChange={e => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                        className="w-full bg-arena-card border border-white/20 rounded-lg px-4 py-3 text-white" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">时间</label>
                      <input type="time" value={scheduleForm.time}
                        onChange={e => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                        className="w-full bg-arena-card border border-white/20 rounded-lg px-4 py-3 text-white" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">擂主队伍</label>
                    <select value={scheduleForm.defenderTeamId}
                      onChange={e => setScheduleForm({ ...scheduleForm, defenderTeamId: e.target.value })}
                      className="w-full bg-arena-card border border-white/20 rounded-lg px-4 py-3 text-white">
                      <option value="">选择擂主队伍</option>
                      {teams.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.wins}胜{t.losses}负)</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">擂主综合段位不可超过4分×5=20分</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">挑战者队伍</label>
                    <select value={scheduleForm.challengerTeamId}
                      onChange={e => setScheduleForm({ ...scheduleForm, challengerTeamId: e.target.value })}
                      className="w-full bg-arena-card border border-white/20 rounded-lg px-4 py-3 text-white">
                      <option value="">选择挑战者队伍</option>
                      {teams.filter(t => t.id !== scheduleForm.defenderTeamId).map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.wins}胜{t.losses}负)</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">本周赏金 (¥)</label>
                    <input type="number" value={scheduleForm.bounty}
                      onChange={e => setScheduleForm({ ...scheduleForm, bounty: e.target.value })}
                      className="w-full bg-arena-card border border-white/20 rounded-lg px-4 py-3 text-white" />
                  </div>

                  <button onClick={handleSaveSchedule}
                    className="w-full py-3 rounded-lg bg-gold-500 text-white font-bold hover:bg-gold-400 flex items-center justify-center gap-2">
                    <Save className="w-5 h-5" /> 保存赛程
                  </button>
                </div>
              </div>

              {/* 本周预览 */}
              <div className="glass rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6">本周赛程预览</h2>
                {pendingMatches[0] ? (
                  <div className="space-y-4">
                    {pendingMatches[0].defender ? (
                      <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                        <div className="text-xs text-red-400">擂主</div>
                        <div className="font-bold text-white text-lg">{pendingMatches[0].defender.name}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {pendingMatches[0].defender.members?.map(m => m.name).join(' · ')}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-red-500/5 border border-dashed border-red-500/20 text-gray-500 text-center">擂主待定</div>
                    )}
                    <div className="text-center py-2">
                      <div className="text-3xl font-black text-gray-500">VS</div>
                      <div className="text-sm text-gray-500 mt-1">{pendingMatches[0].date} {pendingMatches[0].time}</div>
                    </div>
                    {pendingMatches[0].challenger ? (
                      <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <div className="text-xs text-blue-400">挑战者</div>
                        <div className="font-bold text-white text-lg">{pendingMatches[0].challenger.name}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {pendingMatches[0].challenger.members?.map(m => m.name).join(' · ')}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-blue-500/5 border border-dashed border-blue-500/20 text-gray-500 text-center">挑战者待定</div>
                    )}
                    <div className="p-3 rounded-lg bg-gold-500/10 border border-gold-500/20 text-center">
                      <div className="text-xs text-gold-400">赏金</div>
                      <div className="text-2xl font-bold text-gold-400">¥{pendingMatches[0].bounty || 0}</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>暂无本周赛程</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========== 本周签到 ========== */}
          {activeTab === 'signin' && (
            <div className="glass rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <Check className="w-6 h-6 text-green-400" />
                本周报名情况 ({signedPlayers.length}人)
              </h2>
              {signedPlayers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>本周暂无报名</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {signedPlayers.map(player => (
                    <div key={player.id} className="flex items-center justify-between p-4 rounded-lg bg-arena-card">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold">
                          {player.name[0]}
                        </div>
                        <div>
                          <div className="font-medium text-white">{player.name}</div>
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <span className={RANK_COLORS[player.rank]}>{RANK_LABELS[player.rank]}</span>
                            <span>·</span>
                            <span>{player.position}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500">{player.signedAt?.slice(0, 16) || ''}</span>
                        <span className={clsx('px-3 py-1 rounded-full text-xs font-medium',
                          player.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400')}>
                          {player.status === 'confirmed' ? '已确认' : '待确认'}
                        </span>
                        {player.status !== 'confirmed' && (
                          <button onClick={() => handleConfirmSignup(player.id)}
                            className="p-2 rounded-lg hover:bg-green-500/20 text-green-400">
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========== 录入结果 ========== */}
          {activeTab === 'results' && (
            <div className="glass rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <Trophy className="w-6 h-6 text-gold-400" />
                录入比赛结果
              </h2>
              {pendingMatches.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>暂无待录入的比赛</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {pendingMatches.map(match => (
                    <div key={match.id} className="p-6 rounded-xl bg-arena-card border border-gold-500/20">
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-bold text-white">第{match.weekNumber}周</span>
                        <span className="px-3 py-1 rounded-full bg-gold-500/20 text-gold-400 text-sm">待录入</span>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        {/* 擂主 */}
                        <div className="text-center flex-1">
                          <div className="text-xs text-gray-400 mb-1">擂主</div>
                          <div className="font-bold text-white">{match.defender?.name || '待定'}</div>
                          {match.defender?.members && (
                            <div className="text-xs text-gray-500 mt-1">
                              {match.defender.members.map(m => m.name).join(' · ')}
                            </div>
                          )}
                        </div>
                        <div className="px-6 text-2xl font-black text-gray-500">VS</div>
                        {/* 挑战者 */}
                        <div className="text-center flex-1">
                          <div className="text-xs text-gray-400 mb-1">挑战者</div>
                          <div className="font-bold text-white">{match.challenger?.name || '待定'}</div>
                          {match.challenger?.members && (
                            <div className="text-xs text-gray-500 mt-1">
                              {match.challenger.members.map(m => m.name).join(' · ')}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button onClick={() => handleRecordResult(match.id, 'defender_win')}
                          className="flex-1 py-3 rounded-lg bg-red-500/20 text-red-400 font-bold hover:bg-red-500/30">
                          擂主胜 🏆
                        </button>
                        <button onClick={() => handleRecordResult(match.id, 'challenger_win')}
                          className="flex-1 py-3 rounded-lg bg-blue-500/20 text-blue-400 font-bold hover:bg-blue-500/30">
                          挑战者胜 🏆
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========== 选手管理 ========== */}
          {activeTab === 'players' && (
            <div className="glass rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <Users className="w-6 h-6 text-blue-400" />
                选手管理
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                      <th className="pb-3 font-medium">选手</th>
                      <th className="pb-3 font-medium">队伍</th>
                      <th className="pb-3 font-medium">段位</th>
                      <th className="pb-3 font-medium">排位分</th>
                      <th className="pb-3 font-medium">胜/负</th>
                      <th className="pb-3 font-medium">调整分数</th>
                      <th className="pb-3 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map(player => (
                      <tr key={player.id} className="border-b border-white/5">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold">
                              {player.name[0]}
                            </div>
                            <div>
                              <div className="font-medium text-white">{player.name}</div>
                              <div className="text-xs text-gray-500">{player.wechat || '—'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          {player.teamName ? (
                            <span className="px-2 py-1 rounded bg-gold-500/20 text-gold-400 text-xs">{player.teamName}</span>
                          ) : (
                            <span className="text-gray-600 text-xs">未组队</span>
                          )}
                        </td>
                        <td className="py-4">
                          <span className={RANK_COLORS[player.rank]}>{RANK_LABELS[player.rank]}</span>
                        </td>
                        <td className="py-4 font-bold text-gold-400">{player.score}</td>
                        <td className="py-4">
                          <span className="text-green-400">{player.wins}</span>
                          <span className="text-gray-500 mx-1">/</span>
                          <span className="text-red-400">{player.losses}</span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleScoreChange(player.id, 5)}
                              className="p-1.5 rounded hover:bg-green-500/20 text-green-400" title="+5分">
                              <TrendingUp className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleScoreChange(player.id, -5)}
                              className="p-1.5 rounded hover:bg-red-500/20 text-red-400" title="-5分">
                              <TrendingDown className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="py-4">
                          <button onClick={() => handleDeletePlayer(player.id, player.name)}
                            className="p-1.5 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400" title="删除选手">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
