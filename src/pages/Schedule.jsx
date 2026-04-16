import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, Clock, Users, Trophy, MapPin } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MatchCard from '../components/MatchCard';
import { useApp } from '../context/AppContext';

export default function Schedule() {
  const { currentWeek } = useApp();
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/matches')
      .then(r => r.json())
      .then(data => {
        setMatches(data.matches || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [currentWeek]);

  const currentMatch = matches.find(m => m.weekNumber === selectedWeek);

  const weeks = [];
  for (let i = currentWeek; i >= currentWeek - 8; i--) {
    weeks.push(i);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Calendar className="w-8 h-8 text-gold-400" />
              赛程安排
            </h1>
            <p className="text-gray-400 mt-2">查看历史比赛和本周赛程</p>
          </div>

          {/* Week Selector */}
          <div className="glass rounded-xl p-4 mb-8">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedWeek(w => Math.min(w + 1, currentWeek))}
                disabled={selectedWeek >= currentWeek}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-4">
                <select
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(Number(e.target.value))}
                  className="bg-arena-card border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                >
                  {weeks.map(w => (
                    <option key={w} value={w}>第{w}周</option>
                  ))}
                </select>
                <span className="text-gray-400">
                  {selectedWeek === currentWeek ? '本周' : `${currentWeek - selectedWeek}周前`}
                </span>
              </div>
              
              <button
                onClick={() => setSelectedWeek(w => Math.max(w - 1, currentWeek - 8))}
                disabled={selectedWeek <= currentWeek - 8}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Current Match Detail */}
          {currentMatch && selectedWeek === currentWeek ? (
            <div className="mb-8">
              <MatchCard match={currentMatch} />
              
              {/* Sign Up CTA */}
              <div className="glass rounded-xl p-6 mt-4 border-gold-500/30 bg-gradient-to-r from-gold-500/5 to-transparent">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">本周比赛正在报名中</h3>
                    <p className="text-gray-400 text-sm mt-1">
                      <Clock className="w-4 h-4 inline mr-1" />
                      {currentMatch.date} {currentMatch.time}
                    </p>
                  </div>
                  <Link
                    to="/register"
                    className="px-6 py-3 rounded-lg bg-gold-500 text-white font-bold hover:bg-gold-400 transition-all"
                  >
                    立即报名参赛
                  </Link>
                </div>
              </div>
            </div>
          ) : currentMatch ? (
            <div className="glass rounded-xl p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">第{currentMatch.weekNumber}周 比赛结果</h3>
                <span className="text-sm text-gray-400">{currentMatch.date}</span>
              </div>
              
              <div className="flex items-center justify-center gap-8">
                {/* Defender */}
                <div className="text-center">
                  <div className={`
                    w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl
                    ${currentMatch.result === 'defender_win' ? 'bg-gold-500/30 ring-4 ring-gold-500' : 'bg-red-500/20'}
                  `}>
                    {currentMatch.result === 'defender_win' ? '👑' : '🛡️'}
                  </div>
                  <div className="font-bold text-white">{currentMatch.defender.name}</div>
                  <div className="text-sm text-red-400">擂主</div>
                </div>
                
                {/* Score */}
                <div className="text-center">
                  <div className="text-4xl font-black text-gray-400">
                    {currentMatch.scores?.defender || 0} : {currentMatch.scores?.challenger || 0}
                  </div>
                  <div className="text-sm text-gray-500 mt-2">
                    {currentMatch.result === 'defender_win' ? '擂主胜' : '挑战者胜'}
                  </div>
                </div>
                
                {/* Challenger */}
                <div className="text-center">
                  <div className={`
                    w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl
                    ${currentMatch.result === 'challenger_win' ? 'bg-gold-500/30 ring-4 ring-gold-500' : 'bg-blue-500/20'}
                  `}>
                    {currentMatch.result === 'challenger_win' ? '👑' : '⚔️'}
                  </div>
                  <div className="font-bold text-white">{currentMatch.challenger.name}</div>
                  <div className="text-sm text-blue-400">挑战者</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass rounded-xl p-8 text-center">
              <Calendar className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400">暂无第{selectedWeek}周的比赛记录</p>
            </div>
          )}

          {/* History */}
          <div className="mt-12">
            <h2 className="text-xl font-bold text-white mb-6">往期比赛</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.filter(m => m.weekNumber < currentWeek).slice(0, 6).map((match) => (
                <MatchCard key={match.id} match={match} compact />
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
