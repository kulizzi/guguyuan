import React from 'react';
import { Trophy, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import clsx from 'clsx';

export default function ScoreDisplay({ score, change = 0, size = 'normal' }) {
  const sizeClasses = {
    small: 'text-lg',
    normal: 'text-2xl',
    large: 'text-4xl',
  };

  const getTrendIcon = () => {
    if (change > 0) return <TrendingUp className="w-4 h-4 text-green-400" />;
    if (change < 0) return <TrendingDown className="w-4 h-4 text-red-400" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getTrendColor = () => {
    if (change > 0) return 'text-green-400';
    if (change < 0) return 'text-red-400';
    return 'text-gray-400';
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <Trophy className={clsx('text-gold-400', size === 'small' ? 'w-4 h-4' : 'w-6 h-6')} />
        <span className={clsx('font-bold text-gold-gradient', sizeClasses[size])}>
          {score}
        </span>
      </div>
      {change !== 0 && (
        <div className={clsx('flex items-center gap-1 text-sm', getTrendColor())}>
          {getTrendIcon()}
          <span>{change > 0 ? '+' : ''}{change}</span>
        </div>
      )}
    </div>
  );
}
