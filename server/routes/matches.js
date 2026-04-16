import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

// Nedb promisify helpers
const find = (db, query) => new Promise((res, rej) => db.find(query, (e, d) => e ? rej(e) : res(d)));
const findOne = (db, query) => new Promise((res, rej) => db.findOne(query, (e, d) => e ? rej(e) : res(d)));
const insert = (db, doc) => new Promise((res, rej) => db.insert(doc, (e, d) => e ? rej(e) : res(d)));
const remove = (db, query) => new Promise((res, rej) => db.remove(query, {}, (e, n) => e ? rej(e) : res(n)));

// 获取赛程列表
router.get('/', async (req, res) => {
  try {
    const { week, status } = req.query;
    const db = getDb();

    let query = {};
    if (week) query.weekNumber = parseInt(week);
    if (status) query.status = status;

    const matches = await find(db.matches, query);
    matches.sort((a, b) => b.weekNumber - a.weekNumber);

    const teams = await find(db.teams, {});
    const teamMap = {};
    teams.forEach(t => {
      const avgScore = t.memberIds?.length
        ? t.memberIds.reduce((s, uid) => {
            const u = teams.find(x => x)?.memberIds; // 复用方式，下方重构
            return s;
          }, 0) / (t.memberIds.length || 1)
        : 0;
      teamMap[t._id] = {
        name: t.name,
        memberIds: t.memberIds || [],
        wins: t.wins || 0,
        losses: t.losses || 0
      };
    });

    // 重新获取成员详情
    const users = await find(db.users, { isAdmin: 0 });

    const enrichedMatches = matches.map(m => {
      const defTeam = teamMap[m.defenderTeamId];
      const chaTeam = teamMap[m.challengerTeamId];
      const defMembers = defTeam?.memberIds?.map(uid => users.find(u => u._id === uid)).filter(Boolean) || [];
      const chaMembers = chaTeam?.memberIds?.map(uid => users.find(u => u._id === uid)).filter(Boolean) || [];

      return {
        ...m,
        id: m._id,
        weekNumber: m.weekNumber,
        date: m.date,
        time: m.time,
        bounty: m.bounty,
        status: m.status,
        result: m.result,
        defender: defTeam ? {
          id: m.defenderTeamId,
          name: defTeam.name,
          wins: defTeam.wins,
          losses: defTeam.losses,
          members: defMembers.map(u => ({ id: u._id, name: u.name, rank: u.rank, position: u.position, score: u.score }))
        } : null,
        challenger: chaTeam ? {
          id: m.challengerTeamId,
          name: chaTeam.name,
          wins: chaTeam.wins,
          losses: chaTeam.losses,
          members: chaMembers.map(u => ({ id: u._id, name: u.name, rank: u.rank, position: u.position, score: u.score }))
        } : null
      };
    });

    res.json({ success: true, matches: enrichedMatches });
  } catch (error) {
    console.error('Get matches error:', error);
    res.json({ success: false, message: '获取赛程失败' });
  }
});

// 获取本周赛程
router.get('/current', async (req, res) => {
  try {
    const db = getDb();
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const weekNumber = Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7);

    const match = await findOne(db.matches, { weekNumber });
    if (!match) return res.json({ success: true, match: null, weekNumber });

    const teams = await find(db.teams, {});
    const users = await find(db.users, { isAdmin: 0 });

    const enrichTeam = (teamId) => {
      if (!teamId) return null;
      const team = teams.find(t => t._id === teamId);
      if (!team) return null;
      return {
        id: team._id,
        name: team.name,
        wins: team.wins || 0,
        losses: team.losses || 0,
        members: (team.memberIds || []).map(uid => {
          const u = users.find(x => x._id === uid);
          return u ? { id: u._id, name: u.name, rank: u.rank, position: u.position, score: u.score } : null;
        }).filter(Boolean)
      };
    };

    res.json({
      success: true,
      match: { ...match, id: match._id, defender: enrichTeam(match.defenderTeamId), challenger: enrichTeam(match.challengerTeamId) },
      weekNumber
    });
  } catch (error) {
    console.error('Get current match error:', error);
    res.json({ success: false, message: '获取当前赛程失败' });
  }
});

// 个人报名（选手报名参赛，不是队伍报名）
router.post('/signup', async (req, res) => {
  try {
    const { weekNumber, userId } = req.body;
    if (!weekNumber || !userId) return res.json({ success: false, message: '参数错误' });

    const db = getDb();
    const existing = await findOne(db.signups, { weekNumber: parseInt(weekNumber), userId });
    if (existing) return res.json({ success: false, message: '已经报名过了' });

    await insert(db.signups, {
      weekNumber: parseInt(weekNumber),
      userId,
      status: 'pending',
      signedAt: new Date().toISOString()
    });

    res.json({ success: true, message: '报名成功' });
  } catch (error) {
    console.error('Signup error:', error);
    res.json({ success: false, message: '报名失败' });
  }
});

// 取消报名
router.delete('/signup', async (req, res) => {
  try {
    const { weekNumber, userId } = req.body;
    const db = getDb();
    await remove(db.signups, { weekNumber: parseInt(weekNumber), userId });
    res.json({ success: true, message: '取消报名成功' });
  } catch (error) {
    res.json({ success: false, message: '取消报名失败' });
  }
});

// 获取本周签到列表
router.get('/signups/:weekNumber', async (req, res) => {
  try {
    const { weekNumber } = req.params;
    const db = getDb();
    const signups = await find(db.signups, { weekNumber: parseInt(weekNumber) });
    const users = await find(db.users, { isAdmin: 0 });

    const players = signups.map(s => {
      const user = users.find(u => u._id === s.userId);
      if (!user) return null;
      return {
        id: user._id,
        name: user.name,
        rank: user.rank,
        position: user.position,
        score: user.score || 1000,
        status: s.status,
        signedAt: s.signedAt
      };
    }).filter(Boolean);

    players.sort((a, b) => new Date(a.signedAt) - new Date(b.signedAt));
    res.json({ success: true, players });
  } catch (error) {
    res.json({ success: false, message: '获取签到列表失败' });
  }
});

export default router;
