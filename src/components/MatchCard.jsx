import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Users, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

const statusConfig = {
  upcoming: { label: '即将开始', color: 'text-blue-400', bg: 'bg-blue-500/20' },
  ongoing: { label: '进行中', color: 'text-green-400', bg: 'bg-green-500/20', animate: true },
  completed: { label: '已结束', color: 'text-gray-400', bg: 'bg-gray-500/20' },
  signup: { label: '报名中', color: 'text-gold-400', bg: 'bg-gold-500/20' },
};

const positionEmoji = {
  '上单': '🏟️', '打野': '🌲', '中单': '⚡', 'ADC': '🎯', '辅助': '💚'
};

export default function MatchCard({ match, compact = false }) {
  const status = statusConfig[match.status] || statusConfig.upcoming;

  if (compact) {
    return (
      <Link to="/schedule">
        <div className="glass rounded-lg p-3 card-hover cursor-pointer flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={clsx('w-2 h-2 rounded-full', status.color.replace('text-', 'bg-'), status.animate && 'animate-pulse')} />
            <span className="text-sm text-gray-300">第{match.weekNumber}周</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={clsx('text-xs px-2 py-0.5 rounded', status.bg, status.color)}>{status.label}</span>
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </div>
        </div>
      </Link>
    );
  }

  // 渲染队伍成员小头像
  const renderMembers = (members = []) => (
    <div className="flex gap-1 mt-2">
      {members.slice(0, 5).map((m, i) => (
        <div
          key={m.id || i}
          className="w-6 h-6 rounded-full bg-arena-card border border-white/10 flex items-center justify-center text-[10px] font-bold text-gray-300"
          title={`${m.name} (${m.position})`}
        >
          {positionEmoji[m.position] || '❓'}
        </div>
      ))}
      {members.length === 0 && <span className="text-xs text-gray-500">待组队</span>}
    </div>
  );

  return (
    <div className="glass rounded-xl overflow-hidden card-hover">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600/50 to-transparent p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gold-500/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">第{match.weekNumber}周 擂台赛</h3>
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {match.date} {match.time}
                </span>
              </div>
            </div>
          </div>
          <span className={clsx('text-xs px-3 py-1 rounded-full', status.bg, status.color)}>{status.label}</span>
        </div>
      </div>

      {/* Teams */}
      <div className="p-4 space-y-2">
        {/* 擂主 */}
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">🛡️</div>
              <div>
                <div className="text-xs text-red-400 font-medium">擂主</div>
                <div className="font-bold text-white text-lg">
                  {match.defender?.name || '待组队'}
                </div>
                {match.defender?.members?.length > 0 && (
                  <div className="text-xs text-gray-400 mt-0.5">
                    {match.defender.members.map(m => m.name).join(' · ')}
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">战绩</div>
              <div className="font-bold text-red-400">
                {match.defender ? `${match.defender.wins || 0}胜${match.defender.losses || 0}负` : '-'}
              </div>
            </div>
          </div>
          {renderMembers(match.defender?.members)}
        </div>

        {/* VS */}
        <div className="text-center py-1">
          <span className="text-2xl font-black text-gray-600">⚔️ VS ⚔️</span>
        </div>

        {/* 挑战者 */}
        <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">⚔️</div>
              <div>
                <div className="text-xs text-blue-400 font-medium">挑战者</div>
                <div className="font-bold text-white text-lg">
                  {match.challenger?.name || '待组队'}
                </div>
                {match.challenger?.members?.length > 0 && (
                  <div className="text-xs text-gray-400 mt-0.5">
                    {match.challenger.members.map(m => m.name).join(' · ')}
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">战绩</div>
              <div className="font-bold text-blue-400">
                {match.challenger ? `${match.challenger.wins || 0}胜${match.challenger.losses || 0}负` : '-'}
              </div>
            </div>
          </div>
          {renderMembers(match.challenger?.members)}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4 text-gray-400">
            {match.defender?.members?.length > 0 && match.challenger?.members?.length > 0 && (
              <span className="flex items-center gap-1 text-green-400">
                <Users className="w-4 h-4" />
                {match.defender.members.length + match.challenger.members.length}人参赛
              </span>
            )}
            {match.bounty > 0 && (
              <span className="text-gold-400">赏金: ¥{match.bounty}</span>
            )}
          </div>
          <Link to="/schedule" className="text-primary-400 hover:text-primary-300 flex items-center gap-1">
            查看详情 <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 结果展示 */}
        {match.status === 'completed' && match.result && (
          <div className="mt-3 pt-3 border-t border-white/10">
            <div className={clsx(
              'text-center py-2 rounded-lg font-bold text-sm',
              match.result === 'defender_win' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
            )}>
              🏆 {match.result === 'defender_win' ? match.defender?.name : match.challenger?.name} 获胜！
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
