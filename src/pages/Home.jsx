import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sword, Trophy, Users, Calendar, ChevronRight, Zap, Crown, TrendingUp, Sparkles, Shield } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MatchCard from '../components/MatchCard';
import TeamCard from '../components/TeamCard';
import PlayerCard from '../components/PlayerCard';
import { useApp } from '../context/AppContext';

export default function Home() {
  const { currentWeek } = useApp();
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalMatches: 0,
    totalPrize: 0,
    totalTeams: 0
  });
  const [latestMatch, setLatestMatch] = useState({
    weekNumber: currentWeek,
    date: '每周六晚8点',
    status: 'signup',
    defender: null,
    challenger: null,
    bounty: 200
  });
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    // 加载实际数据
    Promise.all([
      fetch('/api/matches/current').then(r => r.json()),
      fetch('/api/players').then(r => r.json()),
      fetch('/api/admin/teams', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken') || ''}` }
      }).then(r => r.json()).catch(() => ({ teams: [] }))
    ]).then(([matchData, playersData, teamsData]) => {
      if (matchData.match) {
        setLatestMatch({
          ...matchData.match,
          weekNumber: matchData.weekNumber || currentWeek,
          defender: matchData.match.defender || null,
          challenger: matchData.match.challenger || null
        });
      }
      setPlayers(playersData.players || []);
      setTeams(teamsData.teams || []);

      const allPlayers = playersData.players || [];
      setStats({
        totalPlayers: allPlayers.length,
        totalMatches: 0,
        totalPrize: 0,
        totalTeams: (teamsData.teams || []).length
      });
    }).catch(() => {
      // 后端未启动，显示默认空状态
    });
  }, [currentWeek]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gold-500/5 to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gold-500/10 rounded-full blur-[100px]" />
        
        <div className="max-w-7xl mx-auto px-4 relative">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-400 text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              第{currentWeek}周 报名进行中
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black mb-6">
              <span className="text-gold-gradient">咕咕院</span>
              <br />
              <span className="text-white">LOL擂台赛</span>
            </h1>
            
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              群友们自由组队的周赛擂台，一队擂主 vs 多队挑战者，
              <br />单败淘汰赛制，争夺每周赏金！
            </p>
            
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link
                to="/register"
                className="flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white font-bold text-lg hover:from-gold-400 hover:to-gold-500 transition-all shadow-lg shadow-gold-500/25"
              >
                <Sword className="w-5 h-5" />
                立即报名
              </Link>
              <Link
                to="/rules"
                className="flex items-center gap-2 px-8 py-4 rounded-xl border border-gray-600 text-gray-300 font-bold text-lg hover:text-white hover:border-gray-500 transition-all"
              >
                了解规则
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-arena-card/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Users, label: '注册选手', value: stats.totalPlayers, color: 'text-blue-400' },
              { icon: Shield, label: '参赛队伍', value: stats.totalTeams, color: 'text-gold-400' },
              { icon: Calendar, label: '已完成比赛', value: stats.totalMatches, color: 'text-green-400' },
              { icon: Trophy, label: '累计赏金', value: `¥${stats.totalPrize}`, color: 'text-gold-400' },
            ].map((stat, i) => (
              <div key={i} className="glass rounded-xl p-6 text-center">
                <stat.icon className={`w-8 h-8 mx-auto mb-3 ${stat.color}`} />
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Current Week Match */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <Zap className="w-6 h-6 text-gold-400" />
              本周擂台
            </h2>
            <Link to="/schedule" className="text-primary-400 hover:text-primary-300 flex items-center gap-1">
              查看全部
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="max-w-2xl mx-auto">
            <MatchCard match={latestMatch} />
          </div>
        </div>
      </section>

      {/* Rankings */}
      <section className="py-16 bg-arena-card/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {/* 队伍榜单 */}
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-3 mb-6">
                <Shield className="w-6 h-6 text-gold-400" />
                队伍榜
              </h2>
              {teams.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {teams.slice(0, 4).map((team, i) => (
                      <TeamCard key={team.id} team={team} showDetails={false} />
                    ))}
                  </div>
                  <Link to="/schedule" className="block mt-4 text-center py-3 rounded-lg border border-gray-700 text-gray-400 hover:text-white transition-all">
                    查看全部队伍
                  </Link>
                </>
              ) : (
                <div className="glass rounded-xl p-8 text-center">
                  <Shield className="w-12 h-12 mx-auto text-gray-600 mb-3" />
                  <p className="text-gray-400">暂无参赛队伍</p>
                  <p className="text-gray-500 text-sm mt-1">管理员创建队伍后即可开始比赛</p>
                </div>
              )}
            </div>

            {/* 选手榜 */}
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-3 mb-6">
                <TrendingUp className="w-6 h-6 text-blue-400" />
                选手榜
              </h2>
              {players.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {players.slice(0, 4).map((player) => (
                      <PlayerCard key={player.id} player={player} />
                    ))}
                  </div>
                  <Link to="/players" className="block mt-4 text-center py-3 rounded-lg border border-gray-700 text-gray-400 hover:text-white transition-all">
                    查看全部选手
                  </Link>
                </>
              ) : (
                <div className="glass rounded-xl p-8 text-center">
                  <Users className="w-12 h-12 mx-auto text-gray-600 mb-3" />
                  <p className="text-gray-400">暂无注册选手</p>
                  <Link to="/register" className="text-primary-400 text-sm mt-2 inline-block hover:underline">
                    立即报名 →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How to Join */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-white text-center mb-12">如何参与</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '01', title: '报名参赛', desc: '在网站上注册账号，填写你的段位和位置' },
              { step: '02', title: '每周签到', desc: '比赛前在网站上签到，确认参赛' },
              { step: '03', title: '组队列战', desc: '根据规则组队，成为擂主或挑战者' },
              { step: '04', title: '赢取赏金', desc: '赢得比赛获得赏金和排位分提升' },
            ].map((item, i) => (
              <div key={i} className="glass rounded-xl p-6 relative">
                <div className="absolute -top-4 left-6 w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {item.step}
                </div>
                <div className="pt-6">
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-gray-400 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
