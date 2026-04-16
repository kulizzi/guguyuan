import React from 'react';
import { Link } from 'react-router-dom';
import { Sword, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="glass border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-400">
            <Sword className="w-5 h-5 text-gold-500" />
            <span>咕咕院LOL擂台赛</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <span>Made with</span>
            <Heart className="w-4 h-4 text-red-500" />
            <span>for gamers</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <Link to="/rules" className="hover:text-white transition-colors">比赛规则</Link>
            <span>|</span>
            <span>每周更新</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
