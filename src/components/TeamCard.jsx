import React from 'react';
import clsx from 'clsx';
import { Users, Trophy, Crown } from 'lucide-react';

const positionEmoji = {
  '上单': '🏟️', '打野': '🌲', '中单': '⚡', 'ADC': '🎯', '辅助': '💚'
};

const positionColor = {
  '上单': 'text-orange-400', '打野': 'text-green-400', '中单': 'text-purple-400', 'ADC': 'text-red-400', '辅助': 'text-teal-400'
};

export default function TeamCard({ team, showDetails = true }) {
  if (!team) return null;

  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gold-500/30 to-gold-600/10 flex items-center justify-center">
            <Users className="w-6 h-6 text-gold-400" />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg">{team.name}</h3>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Trophy className="w-3 h-3 text-gold-400" />
              <span>{team.wins || 0}胜{team.losses || 0}负</span>
              <span>·</span>
              <span>综合段位 {team.totalScore || 0}分</span>
            </div>
          </div>
        </div>
        {team.isChampion && (
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-gold-500/20 text-gold-400 text-xs">
            <Crown className="w-3 h-3" />擂主
          </div>
        )}
      </div>

      {showDetails && team.members?.length > 0 && (
        <div className="space-y-2">
          {['上单', '打野', '中单', 'ADC', '辅助'].map(pos => {
            const member = team.members.find(m => m.position === pos);
            return (
              <div key={pos} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{positionEmoji[pos]}</span>
                  <span className="text-gray-400 w-10">{pos}</span>
                </div>
                {member ? (
                  <div className="flex items-center gap-2">
                    <span className={clsx('font-medium', positionColor[pos])}>{member.name}</span>
                    <span className="text-xs text-gray-500">{member.rank}分</span>
                  </div>
                ) : (
                  <span className="text-gray-600 text-xs">空缺</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
