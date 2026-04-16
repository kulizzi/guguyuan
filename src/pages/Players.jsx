import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, Crown, Filter } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PlayerCard from '../components/PlayerCard';
import clsx from 'clsx';

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [search, setSearch] = useState('');
  const [rankFilter, setRankFilter] = useState('all');
  const [sortBy, setSortBy] = useState('score');

  useEffect(() => {
    fetch('/api/players')
      .then(r => r.json())
      .then(data => setPlayers(data.players || []))
      .catch(() => {});
  }, []);

  const filteredPlayers = players
    .filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchRank = rankFilter === 'all' || p.rank === Number(rankFilter);
      return matchSearch && matchRank;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'wins') return b.wins - a.wins;
      if (sortBy === 'weekly') return b.weeklyWins - a.weeklyWins;
      return 0;
    });

  const champion = players.find(p => p.isChampion); // 保留备用

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-400" />
                选手列表
              </h1>
              <p className="text-gray-400 mt-2">共{players.length}位选手</p>
            </div>
          </div>

          {/* Filters */}
          <div className="glass rounded-xl p-4 mb-8">
            <div className="flex flex-wrap items-center gap-4">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索选手..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-arena-card border border-white/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                />
              </div>

              {/* Rank Filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={rankFilter}
                  onChange={(e) => setRankFilter(e.target.value)}
                  className="bg-arena-card border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500"
                >
                  <option value="all">全部段位</option>
                  <option value="5">5分</option>
                  <option value="4">4分</option>
                  <option value="3">3分</option>
                  <option value="2">2分</option>
                  <option value="1">1分</option>
                </select>
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-arena-card border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500"
              >
                <option value="score">按排位分</option>
                <option value="wins">按胜场</option>
                <option value="weekly">按周赛胜</option>
              </select>
            </div>
          </div>

          {/* Champion / Top Player Highlight */}
          {filteredPlayers[0] && rankFilter === 'all' && !search && (
            <div className="glass rounded-xl p-6 mb-8 border-gold-500/30 bg-gradient-to-r from-gold-500/10 to-transparent">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-4xl animate-pulse-glow">
                  🏆
                </div>
                <div className="flex-1">
                  <div className="text-gold-400 text-sm font-medium">排位第一</div>
                  <div className="text-2xl font-bold text-white">{filteredPlayers[0].name}</div>
                  <div className="text-gray-400 text-sm mt-1">
                    排位分 {filteredPlayers[0].score} · {filteredPlayers[0].wins}胜{filteredPlayers[0].losses}负
                    {filteredPlayers[0].teamName && <span> · 队伍：{filteredPlayers[0].teamName}</span>}
                  </div>
                </div>
                <Link
                  to={`/player/${filteredPlayers[0].id}`}
                  className="px-4 py-2 rounded-lg bg-gold-500/20 text-gold-400 hover:bg-gold-500/30 transition-all"
                >
                  查看详情
                </Link>
              </div>
            </div>
          )}

          {/* Players Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlayers.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>

          {/* Empty State */}
          {filteredPlayers.length === 0 && (
            <div className="glass rounded-xl p-12 text-center">
              <Users className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400">没有找到符合条件的选手</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
