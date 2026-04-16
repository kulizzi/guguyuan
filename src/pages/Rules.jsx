import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, Crown, Shield, Star, Calendar, ChevronRight, AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Rules() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-black text-white mb-4">
              咕咕院<span className="text-gold-gradient">LOL擂台赛</span>规则
            </h1>
            <p className="text-gray-400 text-lg">从2025年2月20日起试行</p>
          </div>

          {/* Introduction */}
          <div className="glass rounded-2xl p-8 mb-8 border-primary-500/20">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Star className="w-6 h-6 text-primary-400" />
              赛事简介
            </h2>
            <div className="text-gray-300 space-y-4 leading-relaxed">
              <p>
                <strong className="text-white">咕咕院周赛</strong>是允许一队自由组队的擂主和若干临时组队的挑战者进行的争夺周赛赏金的
                <strong className="text-gold-400">单败赏金赛</strong>。
              </p>
              <p>
                周赛对参与观赛的群友也提供了<strong className="text-blue-400">竞猜和助力环节</strong>。
                每一次周赛结束都会动态调整所有参赛选手的群排位分数。
              </p>
              <p className="p-4 rounded-lg bg-gold-500/10 border border-gold-500/20 text-gold-400">
                <strong>重要：</strong>群排位分跟水平分无关，群友在半年结算时会根据分数赢得群主的奖品！
              </p>
            </div>
          </div>

          {/* Defender Rules */}
          <div className="glass rounded-2xl p-8 mb-8 border-red-500/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <Shield className="w-6 h-6 text-red-400" />
              A. 擂主规则
            </h2>
            <div className="text-gray-300 space-y-4">
              <p className="text-lg">
                擂主由<strong className="text-white">有意愿成为擂主的群友中产生</strong>，
                他们可以自愿自行组队，但是会有一些小限制：
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-red-400 font-bold">1</span>
                  </div>
                  <div>
                    <div className="font-bold text-white mb-1">5分卡不能成为擂主</div>
                    <div className="text-sm text-gray-400">最高段位的选手只能作为挑战者参赛</div>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-yellow-400 font-bold">2</span>
                  </div>
                  <div>
                    <div className="font-bold text-white mb-1">4分卡数量不能超过2人</div>
                    <div className="text-sm text-gray-400">擂主队伍中4分选手最多2人</div>
                  </div>
                </div>
              </div>
              <p className="p-4 rounded-lg bg-arena-card text-gray-400">
                <strong className="text-white">规则要点：</strong>只要擂主产生，当周擂主就需要公布自己能够比赛的时间，
                并且公示在群内。
              </p>
            </div>
          </div>

          {/* Challenger Rules */}
          <div className="glass rounded-2xl p-8 mb-8 border-blue-500/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <Users className="w-6 h-6 text-blue-400" />
              B. 挑战者规则
            </h2>
            <div className="text-gray-300 space-y-4">
              <p className="text-lg">
                挑战者由<strong className="text-white">有意愿挑战擂主的群友中产生</strong>。
                挑战者是<strong className="text-blue-400">非自愿组队</strong>，按照报名情况和群主调度来组成队伍。
                可以有多个挑战者队伍。
              </p>
              
              <div className="text-xl font-bold text-white mt-6 mb-4">参赛限制</div>
              <div className="space-y-3">
                <div className="flex items-start gap-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-400 font-bold">1</span>
                  </div>
                  <div>
                    <div className="font-bold text-white mb-1">个人分数限制</div>
                    <div className="text-sm text-gray-400">
                      报名的挑战者<strong>不能比对应位置擂主分数高1分及以上</strong>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-400 font-bold">2</span>
                  </div>
                  <div>
                    <div className="font-bold text-white mb-1">队伍综合分数限制</div>
                    <div className="text-sm text-gray-400">
                      挑战者队综合分数<strong>不能比擂主分数高2分及以上</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ranking System */}
          <div className="glass rounded-2xl p-8 mb-8 border-gold-500/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <Crown className="w-6 h-6 text-gold-400" />
              C. 排位分系统
            </h2>
            <div className="text-gray-300 space-y-4">
              <p>
                根据周赛的胜负结果，<strong className="text-white">整支获胜队伍的5名成员</strong>都会获得<strong className="text-gold-400">排位分数奖励</strong>，同理失败队伍全部成员扣分。
                分数记到个人，半年结算时个人分数决定奖品归属。
              </p>
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div className="p-6 rounded-xl bg-green-500/10 border border-green-500/20">
                  <div className="text-green-400 font-bold text-lg mb-2">胜利奖励</div>
                  <div className="text-3xl font-black text-green-400">+15~+25</div>
                  <div className="text-sm text-gray-400 mt-2">根据对手实力浮动</div>
                </div>
                <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20">
                  <div className="text-red-400 font-bold text-lg mb-2">失败惩罚</div>
                  <div className="text-3xl font-black text-red-400">-5~-15</div>
                  <div className="text-sm text-gray-400 mt-2">根据比赛表现浮动</div>
                </div>
              </div>
              <p className="p-4 rounded-lg bg-gold-500/10 border border-gold-500/20 text-gold-400">
                <strong>提醒：</strong>排位分与段位等级是独立的！段位决定参赛资格，排位分决定群内排名和奖品。
              </p>
            </div>
          </div>

          {/* Rewards */}
          <div className="glass rounded-2xl p-8 mb-8 border-purple-500/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <Trophy className="w-6 h-6 text-purple-400" />
              D. 奖励体系
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-arena-card">
                <div className="text-lg font-bold text-white mb-3">每周奖励</div>
                <ul className="text-gray-400 space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gold-400"></span>
                    获胜队伍的全员获得本周赏金（由队长分配）
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    观赛群友可参与竞猜
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-400"></span>
                    积极参与可获得助力积分
                  </li>
                </ul>
              </div>
              <div className="p-6 rounded-xl bg-gold-500/10 border border-gold-500/20">
                <div className="text-lg font-bold text-gold-400 mb-3">半年结算奖励</div>
                <ul className="text-gray-300 space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="text-gold-400">👑</span>
                    排位分第一名：神秘大奖
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-gray-400">🥈</span>
                    排位分第二名：精美礼品
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-amber-600">🥉</span>
                    排位分第三名：特别奖励
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Important Notes */}
          <div className="glass rounded-2xl p-8 mb-8 border-orange-500/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-orange-400" />
              重要说明
            </h2>
            <div className="space-y-4 text-gray-300">
              <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <div className="font-bold text-orange-400 mb-2">关于段位</div>
                <p className="text-sm">
                  段位（1-5分）是选手自我评估的水平等级，用于确定参赛资格。
                  群主有权对段位信息进行核实和调整。
                </p>
              </div>
              <div className="p-4 rounded-lg bg-arena-card">
                <div className="font-bold text-white mb-2">关于组队</div>
                <p className="text-sm">
                  每支队伍由<strong className="text-gold-400">5名选手</strong>组成（上路、打野、中路、ADC、辅助各一人）。擂主可以自由组队，但需遵守段位限制。挑战者由群主根据报名情况和限制条件进行组队安排。管理员在后台创建队伍并指定阵容后，即可作为擂主或挑战者参赛。
                </p>
              </div>
              <div className="p-4 rounded-lg bg-arena-card">
                <div className="font-bold text-white mb-2">关于比赛时间</div>
                <p className="text-sm">
                  擂主需在当周公布可比赛时间，比赛通常安排在周末晚间进行。
                  如有特殊情况可与群主协商调整。
                </p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <p className="text-gray-400 mb-6">准备好了吗？加入我们！</p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link
                to="/register"
                className="flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 text-white font-bold text-lg hover:from-primary-500 hover:to-primary-600 transition-all"
              >
                立即报名参赛
                <ChevronRight className="w-5 h-5" />
              </Link>
              <Link
                to="/schedule"
                className="flex items-center gap-2 px-8 py-4 rounded-xl border border-gray-600 text-gray-300 font-bold text-lg hover:text-white hover:border-gray-500 transition-all"
              >
                <Calendar className="w-5 h-5" />
                查看赛程
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
