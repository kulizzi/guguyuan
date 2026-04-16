import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, Star, Crown } from 'lucide-react';
import clsx from 'clsx';

const rankConfig = {
  5: { label: '5分', color: 'text-gray-400', bg: 'bg-gray-500/20', border: 'border-gray-500' },
  4: { label: '4分', color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500' },
  3: { label: '3分', color: 'text-green-400', bg: 'bg-green-500/20', border: 'border-green-500' },
  2: { label: '2分', color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500' },
  1: { label: '1分', color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500' },
};

export default function PlayerCard({ player, showStats = true }) {
  const rank = rankConfig[player.rank] || rankConfig[3];

  return (
    <Link to={`/player/${player.id}`}>
      <div className="glass rounded-xl p-4 card-hover cursor-pointer">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-2xl font-bold text-white">
              {player.name?.[0] || '?'}
            </div>
            {player.isChampion && (
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gold-500 rounded-full flex items-center justify-center animate-pulse-glow">
                <Crown className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white truncate">{player.name}</h3>
              {player.isChampion && (
                <Crown className="w-4 h-4 text-gold-400 flex-shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className={clsx(
                'text-xs font-medium px-2 py-0.5 rounded border',
                rank.bg, rank.color, rank.border
              )}>
                {rank.label}
              </span>
              {player.position && (
                <span className="text-xs text-gray-400">{player.position}</span>
              )}
            </div>
          </div>

          {/* Score */}
          {showStats && (
            <div className="text-right">
              <div className="text-2xl font-bold text-gold-gradient">
                {player.score || 0}
              </div>
              <div className="text-xs text-gray-500">排位分</div>
            </div>
          )}
        </div>

        {/* Stats Row */}
        {showStats && (
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-green-400">
                <Zap className="w-3 h-3" />
                <span className="font-semibold">{player.wins || 0}</span>
              </div>
              <div className="text-xs text-gray-500">胜场</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-red-400">
                <Shield className="w-3 h-3" />
                <span className="font-semibold">{player.losses || 0}</span>
              </div>
              <div className="text-xs text-gray-500">败场</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-primary-400">
                <Star className="w-3 h-3" />
                <span className="font-semibold">{player.weeklyWins || 0}</span>
              </div>
              <div className="text-xs text-gray-500">周赛胜</div>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
