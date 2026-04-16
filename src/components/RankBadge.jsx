import React from 'react';
import clsx from 'clsx';

const rankConfig = {
  5: { label: '5分', description: '最高段位', color: 'text-gray-300', bg: 'bg-gray-500/20', border: 'border-gray-400', emoji: '⚪' },
  4: { label: '4分', description: '高水平', color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500', emoji: '🔵' },
  3: { label: '3分', description: '中等水平', color: 'text-green-400', bg: 'bg-green-500/20', border: 'border-green-500', emoji: '🟢' },
  2: { label: '2分', description: '入门水平', color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500', emoji: '🟡' },
  1: { label: '1分', description: '新人', color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500', emoji: '🟠' },
};

export default function RankBadge({ rank, showDescription = false, size = 'normal' }) {
  const config = rankConfig[rank] || rankConfig[3];

  const sizeClasses = {
    small: 'text-xs px-1.5 py-0.5',
    normal: 'text-sm px-2 py-1',
    large: 'text-base px-3 py-1.5',
  };

  return (
    <div className="flex items-center gap-2">
      <span className={clsx(
        'font-medium rounded border',
        sizeClasses[size],
        config.bg,
        config.color,
        config.border
      )}>
        {config.label}
      </span>
      {showDescription && (
        <span className="text-xs text-gray-500">{config.description}</span>
      )}
    </div>
  );
}
