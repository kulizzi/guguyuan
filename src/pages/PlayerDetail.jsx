import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Trophy, TrendingUp, TrendingDown, Calendar, Swords, Crown, Star, Shield, Zap } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import RankBadge from '../components/RankBadge';
import ScoreDisplay from '../components/ScoreDisplay';
import clsx from 'clsx';

export default function PlayerDetail() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - 实际项目中从API获取
    setTimeout(() => {
      const mockPlayer = {
        id: Number(id),
        name: '小明',
        rank: 5,
        score: 1250,
        wins: 15,
        losses: 3,
        weeklyWins: 2,
        weeklyLosses: 0,
        position: 'ADC',
        isChampion: true,
        signupWeeks: [11, 12, 13, 14, 15],
        recentResults: [
          { week: 14, result: 'win', opponent: 'faker', score: '2:1', change: +25 },
          { week: 13, result: 'win', opponent: 'UZI', score: '2:0', change: +20 },
          { week: 12, result: 'win', opponent: 'theshy', score: '2:1', change: +15 },
          { week: 11, result: 'win', opponent: 'rose', score: '2:0', change: +20 },
          { week: 10, result: 'loss', opponent: 'faker', score: '1:2', change: -10 },
        ],
        joinDate: '2025-01-15',
        lastActive: '2026-04-11'
      };
      setPlayer(mockPlayer);
      setLoading(false);
    }, 300);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-400 mb-4">选手不存在</p>
            <Link to="/players" className="text-primary-400 hover:text-primary-300">
              返回选手列表
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const winRate = Math.round((player.wins / (player.wins + player.losses)) * 100);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Back Button */}
          <Link 
            to="/players" 
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回选手列表
          </Link>

          {/* Profile Card */}
          <div className="glass rounded-2xl overflow-hidden mb-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-600/30 to-purple-600/30 p-8 border-b border-white/10">
              <div className="flex items-start gap-6">
                {/* Avatar */}
                <div className="relative">
                  <div className={clsx(
                    'w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold',
                    player.isChampion 
                      ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-white' 
                      : 'bg-gradient-to-br from-primary-500 to-primary-700 text-white'
                  )}>
                    {player.name[0]}
                  </div>
                  {player.isChampion && (
                    <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gold-500 rounded-full flex items-center justify-center animate-pulse-glow">
                      <Crown className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-white">{player.name}</h1>
                    {player.isChampion && (
                      <span className="px-3 py-1 rounded-full bg-gold-500/20 text-gold-400 text-sm font-medium">
                        👑 擂主
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-gray-400">
                    <span>位置: {player.position}</span>
                    <span>|</span>
                    <RankBadge rank={player.rank} showDescription />
                  </div>
                  <div className="mt-4">
                    <ScoreDisplay score={player.score} size="large" />
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                <Zap className="w-6 h-6 mx-auto text-green-400 mb-2" />
                <div className="text-2xl font-bold text-green-400">{player.wins}</div>
                <div className="text-sm text-gray-400">总胜场</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                <Shield className="w-6 h-6 mx-auto text-red-400 mb-2" />
                <div className="text-2xl font-bold text-red-400">{player.losses}</div>
                <div className="text-sm text-gray-400">总败场</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <Trophy className="w-6 h-6 mx-auto text-blue-400 mb-2" />
                <div className="text-2xl font-bold text-blue-400">{winRate}%</div>
                <div className="text-sm text-gray-400">胜率</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-gold-500/10 border border-gold-500/20">
                <Star className="w-6 h-6 mx-auto text-gold-400 mb-2" />
                <div className="text-2xl font-bold text-gold-400">{player.weeklyWins}</div>
                <div className="text-sm text-gray-400">周赛胜场</div>
              </div>
            </div>
          </div>

          {/* Recent Matches */}
          <div className="glass rounded-xl p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <Swords className="w-6 h-6 text-primary-400" />
              最近比赛
            </h2>
            
            <div className="space-y-3">
              {player.recentResults.map((match, i) => (
                <div 
                  key={i}
                  className={clsx(
                    'flex items-center justify-between p-4 rounded-lg',
                    match.result === 'win' ? 'bg-green-500/10' : 'bg-red-500/10'
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={clsx(
                      'w-12 h-12 rounded-lg flex items-center justify-center',
                      match.result === 'win' ? 'bg-green-500/20' : 'bg-red-500/20'
                    )}>
                      {match.result === 'win' ? (
                        <TrendingUp className="w-6 h-6 text-green-400" />
                      ) : (
                        <TrendingDown className="w-6 h-6 text-red-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-white">
                        第{match.week}周 vs {match.opponent}
                      </div>
                      <div className="text-sm text-gray-400">比分: {match.score}</div>
                    </div>
                  </div>
                  <div className={clsx(
                    'flex items-center gap-2 text-lg font-bold',
                    match.change > 0 ? 'text-green-400' : 'text-red-400'
                  )}>
                    {match.change > 0 ? '+' : ''}{match.change}
                    <span className="text-sm text-gray-500 font-normal">分</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="glass rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <Calendar className="w-6 h-6 text-gray-400" />
              参赛记录
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-400 mb-1">参赛周数</div>
                <div className="text-white font-medium">第{player.signupWeeks.join('、')}周</div>
              </div>
              <div>
                <div className="text-gray-400 mb-1">加入时间</div>
                <div className="text-white font-medium">{player.joinDate}</div>
              </div>
              <div>
                <div className="text-gray-400 mb-1">最后活跃</div>
                <div className="text-white font-medium">{player.lastActive}</div>
              </div>
              <div>
                <div className="text-gray-400 mb-1">段位限制</div>
                <div className="text-white font-medium">
                  {player.rank === 5 ? '无法担任擂主(5分卡)' : `可担任擂主(4分≤${player.rank}分)`}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
